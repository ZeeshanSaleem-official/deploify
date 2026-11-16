package main

import (
	"encoding/csv"
	"flag"
	"fmt"
	"math"
	"net/http"
	"os"
	"os/exec"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"
)

const (
	benchmarkNetwork   = "deploify-routing-bench-net"
	traefikProxyName   = "deploify-bench-traefik"
	nginxUnbatchedName = "deploify-bench-nginx-unbatched"
	nginxDebouncedName = "deploify-bench-nginx-debounced"
	pollTimeout        = 45 * time.Second
)

// LatencyStats summarizes activation latency across valid requests for one trial/phase.
type LatencyStats struct {
	Total      int
	Succeeded  int
	Failed     int
	Mean       float64
	StdDev     float64
	Median     float64
	P95        float64
	P99        float64
}

type phaseConfig struct {
	Name   string
	Trial  int
	Stats  LatencyStats
	Values []float64
}

func main() {
	numDeployments := flag.Int("n", 100, "Number of concurrent service containers per phase")
	trials := flag.Int("trials", 1, "Number of repeated trials per phase (use >=5 for publication statistics)")
	debounceMs := flag.Int("debounce-ms", 200, "Batch coalescing window (ms) for Debounced Centralized Nginx")
	traefikPort := flag.Int("traefik-port", 18000, "Host port for Event-Driven Traefik proxy")
	nginxDebouncedPort := flag.Int("nginx-debounced-port", 18082, "Host port for Debounced Centralized Nginx proxy")
	nginxUnbatchedPort := flag.Int("nginx-unbatched-port", 18081, "Host port for Unbatched Centralized Nginx proxy")
	skipUnbatched := flag.Bool("skip-unbatched", false, "Skip legacy unbatched Nginx reload baseline")
	outCSV := flag.String("out", "routing_benchmark_results.csv", "Output CSV path for routing latency measurements")
	flag.Parse()

	if *numDeployments < 1 {
		fmt.Fprintf(os.Stderr, "Invalid -n=%d (must be >= 1)\n", *numDeployments)
		os.Exit(1)
	}
	if *trials < 1 {
		fmt.Fprintf(os.Stderr, "Invalid -trials=%d (must be >= 1)\n", *trials)
		os.Exit(1)
	}

	fmt.Println("==================================================================================================")
	fmt.Printf("Routing Activation Latency Benchmark (%d Concurrent Services x %d Trial(s))\n", *numDeployments, *trials)
	fmt.Printf("Debounce Window: %dms | Ports: Traefik=%d, Nginx-Debounced=%d, Nginx-Unbatched=%d\n",
		*debounceMs, *traefikPort, *nginxDebouncedPort, *nginxUnbatchedPort)
	fmt.Println("==================================================================================================")

	pullImages()
	cleanupAll()
	if err := setupNetwork(); err != nil {
		fmt.Fprintf(os.Stderr, "Failed to setup Docker network: %v\n", err)
		os.Exit(1)
	}
	defer cleanupAll()

	var allPhases []phaseConfig
	debounceWindow := time.Duration(*debounceMs) * time.Millisecond

	for trial := 1; trial <= *trials; trial++ {
		fmt.Printf("\n=== TRIAL %d/%d ===\n", trial, *trials)

		fmt.Println("-> PHASE 1: Event-Driven Traefik Routing (Deploify)")
		tLat := runTraefikEventDrivenTest(*numDeployments, *traefikPort)
		allPhases = append(allPhases, phaseConfig{
			Name:   "Event-Driven Traefik (Deploify)",
			Trial:  trial,
			Stats:  computeStats(tLat, *numDeployments),
			Values: tLat,
		})
		cleanupContainersOnly()

		fmt.Printf("-> PHASE 2: Centralized Nginx (%dms Coalesced Batch Reload)\n", *debounceMs)
		ndLat := runNginxDebouncedTest(*numDeployments, *nginxDebouncedPort, debounceWindow)
		allPhases = append(allPhases, phaseConfig{
			Name:   fmt.Sprintf("Centralized Nginx (%dms Debounced)", *debounceMs),
			Trial:  trial,
			Stats:  computeStats(ndLat, *numDeployments),
			Values: ndLat,
		})
		cleanupContainersOnly()

		if !*skipUnbatched {
			fmt.Println("-> PHASE 3: Centralized Nginx (Naive Unbatched Reload)")
			nuLat := runNginxUnbatchedTest(*numDeployments, *nginxUnbatchedPort)
			allPhases = append(allPhases, phaseConfig{
				Name:   "Centralized Nginx (Unbatched)",
				Trial:  trial,
				Stats:  computeStats(nuLat, *numDeployments),
				Values: nuLat,
			})
			cleanupContainersOnly()
		}
	}

	if err := writeRoutingCSV(*outCSV, allPhases); err != nil {
		fmt.Fprintf(os.Stderr, "Failed writing CSV %s: %v\n", *outCSV, err)
		os.Exit(1)
	}

	printRoutingSummary(allPhases, *outCSV)
}

const traefikImage = "traefik:v2.11"

func pullImages() {
	images := []string{"traefik/whoami", traefikImage, "nginx:alpine"}
	fmt.Printf("-> Pulling required Docker images (traefik/whoami, %s, nginx:alpine)...\n", traefikImage)
	for i, img := range images {
		fmt.Printf("   [%d/%d] docker pull %s\n", i+1, len(images), img)
		cmd := exec.Command("docker", "pull", img)
		cmd.Stdout = os.Stdout
		cmd.Stderr = os.Stderr
		if err := cmd.Run(); err != nil {
			fmt.Printf("  [!] Warn: docker pull %s failed (%v)\n", img, err)
		}
	}
}

func setupNetwork() error {
	out, err := exec.Command("docker", "network", "create", benchmarkNetwork).CombinedOutput()
	if err != nil && !strings.Contains(string(out), "already exists") {
		return fmt.Errorf("%v: %s", err, strings.TrimSpace(string(out)))
	}
	return nil
}

func cleanupContainersOnly() {
	exec.Command("docker", "rm", "-f", traefikProxyName, nginxUnbatchedName, nginxDebouncedName).Run()
	removeByPrefix("deploify-bench-svc-")
}

func cleanupAll() {
	cleanupContainersOnly()
	exec.Command("docker", "network", "rm", benchmarkNetwork).Run()
}

func removeByPrefix(prefix string) {
	out, err := exec.Command("docker", "ps", "-a", "--format", "{{.Names}}").Output()
	if err != nil {
		return
	}
	args := []string{"rm", "-f"}
	for _, line := range strings.Split(string(out), "\n") {
		name := strings.TrimSpace(line)
		if strings.HasPrefix(name, prefix) {
			args = append(args, name)
		}
	}
	if len(args) > 2 {
		exec.Command("docker", args...).Run()
	}
}

func waitForProxyReady(port int) bool {
	client := http.Client{Timeout: 500 * time.Millisecond}
	url := fmt.Sprintf("http://localhost:%d/", port)
	deadline := time.Now().Add(15 * time.Second)
	for time.Now().Before(deadline) {
		resp, err := client.Get(url)
		if err == nil {
			resp.Body.Close()
			return true
		}
		time.Sleep(150 * time.Millisecond)
	}
	return false
}

func runTraefikEventDrivenTest(n, hostPort int) []float64 {
	cmd := exec.Command("docker", "run", "-d", "--name", traefikProxyName,
		"--network", benchmarkNetwork,
		"-p", fmt.Sprintf("%d:80", hostPort),
		"-v", "/var/run/docker.sock:/var/run/docker.sock",
		traefikImage,
		"--providers.docker=true",
		"--providers.docker.exposedbydefault=false",
		"--providers.docker.network="+benchmarkNetwork,
		"--entrypoints.web.address=:80",
	)
	if out, err := cmd.CombinedOutput(); err != nil {
		fmt.Printf("  [!] Failed to start Traefik proxy: %v: %s\n", err, strings.TrimSpace(string(out)))
		return make([]float64, n)
	}
	if !waitForProxyReady(hostPort) {
		fmt.Println("  [!] Timed out waiting for Traefik proxy readiness")
	}

	var wg sync.WaitGroup
	latencies := make([]float64, n)

	for i := 1; i <= n; i++ {
		wg.Add(1)
		go func(idx int) {
			defer wg.Done()
			svcName := fmt.Sprintf("deploify-bench-svc-traefik-%d", idx)
			routePath := fmt.Sprintf("/svc-%d", idx)
			url := fmt.Sprintf("http://localhost:%d%s", hostPort, routePath)

			start := time.Now()
			out, err := exec.Command("docker", "run", "-d", "--name", svcName,
				"--network", benchmarkNetwork,
				"--label", "traefik.enable=true",
				"--label", fmt.Sprintf("traefik.http.routers.%s.rule=PathPrefix(`%s`)", svcName, routePath),
				"traefik/whoami",
			).CombinedOutput()
			if err != nil {
				fmt.Printf("  [!] Traefik service %s start failed: %v: %s\n", svcName, err, strings.TrimSpace(string(out)))
				return
			}

			latencies[idx-1] = pollFor200(url, start)
		}(i)
	}
	wg.Wait()

	if stats := computeStats(latencies, n); stats.Succeeded == 0 {
		if logs, err := exec.Command("docker", "logs", "--tail", "20", traefikProxyName).CombinedOutput(); err == nil {
			fmt.Printf("  [!] Traefik reported 0/%d ready; container logs:\n%s\n", n, strings.TrimSpace(string(logs)))
		}
	}
	return latencies
}

// runNginxDebouncedTest implements a realistic production Nginx reload controller that coalesces concurrent route updates.
func runNginxDebouncedTest(n, hostPort int, coalesceWindow time.Duration) []float64 {
	if out, err := exec.Command("docker", "run", "-d", "--name", nginxDebouncedName,
		"--network", benchmarkNetwork,
		"-p", fmt.Sprintf("%d:80", hostPort),
		"nginx:alpine",
	).CombinedOutput(); err != nil {
		fmt.Printf("  [!] Failed to start Debounced Nginx: %v: %s\n", err, strings.TrimSpace(string(out)))
		return make([]float64, n)
	}
	if !waitForProxyReady(hostPort) {
		fmt.Println("  [!] Timed out waiting for Debounced Nginx readiness")
	}

	tmpConf, err := os.CreateTemp("", "nginx-debounced-*.conf")
	if err != nil {
		fmt.Printf("  [!] Failed to create temp nginx config: %v\n", err)
		return make([]float64, n)
	}
	confPath := tmpConf.Name()
	tmpConf.Close()
	defer os.Remove(confPath)

	var mu sync.Mutex
	locations := make(map[string]string, n)
	notifyCh := make(chan struct{}, 1)
	stopCh := make(chan struct{})
	var reloaderWg sync.WaitGroup

	flushConfig := func() {
		mu.Lock()
		snapshot := make(map[string]string, len(locations))
		for k, v := range locations {
			snapshot[k] = v
		}
		mu.Unlock()
		if len(snapshot) == 0 {
			return
		}
		applyNginxConfig(nginxDebouncedName, confPath, renderNginxConfig(snapshot))
	}

	reloaderWg.Add(1)
	go func() {
		defer reloaderWg.Done()
		var timer *time.Timer
		for {
			if timer == nil {
				select {
				case <-notifyCh:
					timer = time.NewTimer(coalesceWindow)
				case <-stopCh:
					return
				}
			} else {
				select {
				case <-timer.C:
					timer = nil
					flushConfig()
				case <-stopCh:
					timer.Stop()
					flushConfig()
					return
				}
			}
		}
	}()

	var wg sync.WaitGroup
	latencies := make([]float64, n)

	for i := 1; i <= n; i++ {
		wg.Add(1)
		go func(idx int) {
			defer wg.Done()
			svcName := fmt.Sprintf("deploify-bench-svc-nginx-db-%d", idx)
			routePath := fmt.Sprintf("/svc-%d", idx)
			url := fmt.Sprintf("http://localhost:%d%s", hostPort, routePath)

			start := time.Now()
			ip, startErr := startNginxBackendContainer(svcName)
			if startErr != nil {
				fmt.Printf("  [!] %s failed: %v\n", svcName, startErr)
				return
			}

			mu.Lock()
			locations[routePath] = ip
			mu.Unlock()
			select {
			case notifyCh <- struct{}{}:
			default:
			}

			latencies[idx-1] = pollFor200(url, start)
		}(i)
	}

	wg.Wait()
	close(stopCh)
	reloaderWg.Wait()
	return latencies
}

func runNginxUnbatchedTest(n, hostPort int) []float64 {
	if out, err := exec.Command("docker", "run", "-d", "--name", nginxUnbatchedName,
		"--network", benchmarkNetwork,
		"-p", fmt.Sprintf("%d:80", hostPort),
		"nginx:alpine",
	).CombinedOutput(); err != nil {
		fmt.Printf("  [!] Failed to start Unbatched Nginx: %v: %s\n", err, strings.TrimSpace(string(out)))
		return make([]float64, n)
	}
	if !waitForProxyReady(hostPort) {
		fmt.Println("  [!] Timed out waiting for Unbatched Nginx readiness")
	}

	tmpConf, err := os.CreateTemp("", "nginx-unbatched-*.conf")
	if err != nil {
		fmt.Printf("  [!] Failed to create temp nginx config: %v\n", err)
		return make([]float64, n)
	}
	confPath := tmpConf.Name()
	tmpConf.Close()
	defer os.Remove(confPath)

	var wg sync.WaitGroup
	var mu sync.Mutex
	locations := make(map[string]string, n)
	latencies := make([]float64, n)

	for i := 1; i <= n; i++ {
		wg.Add(1)
		go func(idx int) {
			defer wg.Done()
			svcName := fmt.Sprintf("deploify-bench-svc-nginx-ub-%d", idx)
			routePath := fmt.Sprintf("/svc-%d", idx)
			url := fmt.Sprintf("http://localhost:%d%s", hostPort, routePath)

			start := time.Now()
			ip, startErr := startNginxBackendContainer(svcName)
			if startErr != nil {
				fmt.Printf("  [!] %s failed: %v\n", svcName, startErr)
				return
			}

			mu.Lock()
			locations[routePath] = ip
			applyNginxConfig(nginxUnbatchedName, confPath, renderNginxConfig(locations))
			mu.Unlock()

			latencies[idx-1] = pollFor200(url, start)
		}(i)
	}
	wg.Wait()
	return latencies
}

func startNginxBackendContainer(svcName string) (string, error) {
	if out, err := exec.Command("docker", "run", "-d", "--name", svcName, "--network", benchmarkNetwork, "traefik/whoami").CombinedOutput(); err != nil {
		return "", fmt.Errorf("docker run: %v: %s", err, strings.TrimSpace(string(out)))
	}
	out, err := exec.Command("docker", "inspect", "-f", "{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}", svcName).CombinedOutput()
	if err != nil {
		return "", fmt.Errorf("docker inspect: %v: %s", err, strings.TrimSpace(string(out)))
	}
	ip := strings.TrimSpace(string(out))
	if ip == "" {
		return "", fmt.Errorf("empty container IP for %s", svcName)
	}
	return ip, nil
}

func applyNginxConfig(containerName, localConfPath, confBody string) {
	if err := os.WriteFile(localConfPath, []byte(confBody), 0644); err != nil {
		fmt.Printf("  [!] Failed writing %s: %v\n", localConfPath, err)
		return
	}
	if out, err := exec.Command("docker", "cp", localConfPath, containerName+":/etc/nginx/nginx.conf").CombinedOutput(); err != nil {
		fmt.Printf("  [!] docker cp failed: %v: %s\n", err, strings.TrimSpace(string(out)))
		return
	}
	if out, err := exec.Command("docker", "exec", containerName, "nginx", "-s", "reload").CombinedOutput(); err != nil {
		fmt.Printf("  [!] nginx reload failed: %v: %s\n", err, strings.TrimSpace(string(out)))
	}
}

// renderNginxConfig builds a deterministic sorted Nginx configuration for reproducible reloads.
func renderNginxConfig(locations map[string]string) string {
	paths := make([]string, 0, len(locations))
	for p := range locations {
		paths = append(paths, p)
	}
	sort.Strings(paths)

	var b strings.Builder
	b.WriteString("events {}\nhttp {\n    server {\n        listen 80;\n")
	for _, routePath := range paths {
		targetIP := locations[routePath]
		if targetIP == "" {
			continue
		}
		b.WriteString(fmt.Sprintf("        location %s { proxy_pass http://%s:80; }\n", routePath, targetIP))
	}
	b.WriteString("    }\n}\n")
	return b.String()
}

func pollFor200(url string, start time.Time) float64 {
	client := http.Client{Timeout: 500 * time.Millisecond}
	for {
		resp, err := client.Get(url)
		if err == nil {
			resp.Body.Close()
			if resp.StatusCode == 200 {
				return time.Since(start).Seconds()
			}
		}
		if time.Since(start) > pollTimeout {
			return pollTimeout.Seconds()
		}
		time.Sleep(50 * time.Millisecond)
	}
}

// computeStats calculates summary latency statistics excluding timed-out runs.
func computeStats(latencies []float64, total int) LatencyStats {
	valid := make([]float64, 0, len(latencies))
	for _, l := range latencies {
		if l > 0 && l < pollTimeout.Seconds() {
			valid = append(valid, l)
		}
	}
	stats := LatencyStats{
		Total:     total,
		Succeeded: len(valid),
		Failed:    total - len(valid),
	}
	if len(valid) == 0 {
		return stats
	}

	sort.Float64s(valid)

	var sum float64
	for _, l := range valid {
		sum += l
	}
	stats.Mean = sum / float64(len(valid))

	if len(valid) > 1 {
		var sq float64
		for _, l := range valid {
			d := l - stats.Mean
			sq += d * d
		}
		stats.StdDev = math.Sqrt(sq / float64(len(valid)-1))
	}

	mid := len(valid) / 2
	if len(valid)%2 == 0 {
		stats.Median = (valid[mid-1] + valid[mid]) / 2.0
	} else {
		stats.Median = valid[mid]
	}

	stats.P95 = percentile(valid, 0.95)
	stats.P99 = percentile(valid, 0.99)
	return stats
}

func percentile(sorted []float64, q float64) float64 {
	if len(sorted) == 0 {
		return 0
	}
	idx := int(math.Ceil(float64(len(sorted))*q)) - 1
	if idx < 0 {
		idx = 0
	}
	if idx >= len(sorted) {
		idx = len(sorted) - 1
	}
	return sorted[idx]
}

func writeRoutingCSV(path string, phases []phaseConfig) error {
	f, err := os.Create(path)
	if err != nil {
		return err
	}
	defer f.Close()

	w := csv.NewWriter(f)
	if err := w.Write([]string{
		"Trial", "Architecture", "Succeeded", "Total",
		"Mean (s)", "SD (s)", "Median (s)", "P95 (s)", "P99 (s)",
	}); err != nil {
		return err
	}
	for _, p := range phases {
		row := []string{
			strconv.Itoa(p.Trial),
			p.Name,
			strconv.Itoa(p.Stats.Succeeded),
			strconv.Itoa(p.Stats.Total),
			fmt.Sprintf("%.4f", p.Stats.Mean),
			fmt.Sprintf("%.4f", p.Stats.StdDev),
			fmt.Sprintf("%.4f", p.Stats.Median),
			fmt.Sprintf("%.4f", p.Stats.P95),
			fmt.Sprintf("%.4f", p.Stats.P99),
		}
		if err := w.Write(row); err != nil {
			return err
		}
	}
	w.Flush()
	return w.Error()
}

func printRoutingSummary(phases []phaseConfig, outCSV string) {
	fmt.Println("\n==================================================================================================")
	fmt.Printf("ROUTING BENCHMARK SUMMARY - SAVED TO %s\n", outCSV)
	fmt.Println("==================================================================================================")
	fmt.Printf("%-6s %-34s %-10s %-14s %-10s %-10s %-10s\n",
		"Trial", "Architecture", "Success", "Mean +/- SD", "Median", "P95", "P99")
	fmt.Println("--------------------------------------------------------------------------------------------------")
	for _, p := range phases {
		s := p.Stats
		fmt.Printf("%-6d %-34s %-10s %-14s %-10.3fs %-10.3fs %-10.3fs\n",
			p.Trial,
			p.Name,
			fmt.Sprintf("%d/%d", s.Succeeded, s.Total),
			fmt.Sprintf("%.3f +/- %.3f", s.Mean, s.StdDev),
			s.Median,
			s.P95,
			s.P99,
		)
	}
	fmt.Println("==================================================================================================")
}
