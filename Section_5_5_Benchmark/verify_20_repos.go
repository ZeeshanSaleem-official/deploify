package main

import (
	"bytes"
	"context"
	"encoding/csv"
	"encoding/json"
	"flag"
	"fmt"
	"io"
	"math"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"time"
)

const (
	npmRetryCmd = "npm config set fetch-retries 5 && npm config set fetch-retry-mintimeout 20000 && npm config set fetch-retry-maxtimeout 120000 && npm config set maxsockets 5"
	npmrcBody   = "fetch-retries=5\nfetch-retry-mintimeout=20000\nfetch-retry-maxtimeout=120000\nmaxsockets=5\naudit=false\nfund=false\n"
)

const (
	categoryStaticSite = "Static Site"
	categoryWebServer  = "Web Server"

	stackReactStatic = "React/Build"
	stackViteDist    = "Vite/Dist"
	stackNodeExpress = "Node/Express"
	stackGoAlpine    = "Go/Alpine"
)

// RepoSpec defines one synthetic benchmark repository.
type RepoSpec struct {
	ID       int
	Category string
	Stack    string
	OutDir   string // static output dir ("build" or "dist") when Category == categoryStaticSite
	Port     int
}

// EngineMeasurement holds build size, duration, and runtime HTTP verification for one engine run.
type EngineMeasurement struct {
	SizeMB  float64
	TimeSec float64
	Passed  bool
	Skipped bool
	ErrMsg  string
}

// TrialResult captures all three engines for a single repository trial.
type TrialResult struct {
	Repo     RepoSpec
	Trial    int
	Naive    EngineMeasurement
	Nixpacks EngineMeasurement
	Deploify EngineMeasurement
}

func main() {
	trials := flag.Int("trials", 1, "Number of repeated trials per repository (use >=3 for publication mean +/- SD)")
	count := flag.Int("repos", 20, "Number of synthetic benchmark repositories to evaluate (1..20)")
	skipNixpacks := flag.Bool("skip-nixpacks", false, "Skip Nixpacks baseline even if nixpacks CLI is present in PATH")
	skipPull := flag.Bool("skip-pull", false, "Skip pre-pulling Docker base images before running trials")
	noCache := flag.Bool("no-cache", false, "Pass --no-cache to docker build for cold-build timing")
	verbose := flag.Bool("v", false, "Stream live docker/nixpacks build output to stdout")
	buildTimeout := flag.Duration("timeout", 10*time.Minute, "Per-engine build timeout before aborting (e.g. 10m)")
	outCSV := flag.String("out", "benchmark_results.csv", "Output CSV path for empirical measurements")
	flag.Parse()

	if *count < 1 || *count > 20 {
		fmt.Fprintf(os.Stderr, "Invalid -repos=%d (must be 1..20)\n", *count)
		os.Exit(1)
	}
	if *trials < 1 {
		fmt.Fprintf(os.Stderr, "Invalid -trials=%d (must be >=1)\n", *trials)
		os.Exit(1)
	}

	nixpacksBin, nixErr := exec.LookPath("nixpacks")
	useNixpacks := !*skipNixpacks && nixErr == nil && nixpacksBin != ""

	fmt.Println("==================================================================================================")
	fmt.Printf("Section 5.5 Benchmark: Naive vs. Nixpacks vs. Deploify (%d Repos x %d Trial(s))\n", *count, *trials)
	if useNixpacks {
		fmt.Printf("Nixpacks SOTA detected at: %s\n", nixpacksBin)
	} else if *skipNixpacks {
		fmt.Println("Nixpacks SOTA disabled via -skip-nixpacks.")
	} else {
		fmt.Println("Nixpacks SOTA not found in PATH (recording 'skipped'; install via `npm install -g nixpacks`).")
	}
	fmt.Printf("Build Timeout: %s | Live Logs (-v): %v\n", *buildTimeout, *verbose)
	fmt.Println("==================================================================================================")

	if !*skipPull {
		prePullBaseImages(*count, *buildTimeout)
	}

	rawTempDir, err := os.MkdirTemp(".", ".bench_tmp-*")
	if err != nil {
		fmt.Fprintf(os.Stderr, "Failed to create temp benchmark dir: %v\n", err)
		os.Exit(1)
	}
	baseDir, err := filepath.Abs(rawTempDir)
	if err != nil {
		baseDir = rawTempDir
	}
	defer os.RemoveAll(baseDir)

	specs := buildRepoSpecs(*count)
	allResults := make([]TrialResult, 0, len(specs)*(*trials))

	for trial := 1; trial <= *trials; trial++ {
		fmt.Printf("\n=== TRIAL %d/%d ===\n", trial, *trials)
		for _, spec := range specs {
			res := runRepoTrial(baseDir, spec, trial, useNixpacks, *noCache, *verbose, *buildTimeout)
			allResults = append(allResults, res)
		}
	}

	if err := writeBenchmarkCSV(*outCSV, allResults); err != nil {
		fmt.Fprintf(os.Stderr, "Error writing CSV %s: %v\n", *outCSV, err)
		os.Exit(1)
	}

	printSummaryTable(allResults, useNixpacks, *outCSV)
}

// buildRepoSpecs creates deterministic polyglot specifications matching Deploify's real deployer engine.
func buildRepoSpecs(count int) []RepoSpec {
	specs := make([]RepoSpec, 0, count)
	for i := 1; i <= count; i++ {
		switch {
		case i <= 5:
			specs = append(specs, RepoSpec{ID: i, Category: categoryStaticSite, Stack: stackReactStatic, OutDir: "build", Port: 80})
		case i <= 10:
			specs = append(specs, RepoSpec{ID: i, Category: categoryStaticSite, Stack: stackViteDist, OutDir: "dist", Port: 80})
		case i <= 15:
			specs = append(specs, RepoSpec{ID: i, Category: categoryWebServer, Stack: stackNodeExpress, Port: 3000})
		default:
			specs = append(specs, RepoSpec{ID: i, Category: categoryWebServer, Stack: stackGoAlpine, Port: 8080})
		}
	}
	return specs
}

func prePullBaseImages(count int, timeout time.Duration) {
	images := []string{"node:20-slim", "node:20-alpine", "nginx:alpine"}
	if count > 10 {
		images = append(images, "node:20")
	}
	if count > 15 {
		images = append(images, "golang:1.22", "golang:1.22-alpine", "alpine:3.19")
	}
	fmt.Printf("-> Pre-pulling %d Docker base image(s) so per-trial timing excludes base pulls...\n", len(images))
	for i, img := range images {
		fmt.Printf("   [%d/%d] docker pull %s\n", i+1, len(images), img)
		ctx := context.Background()
		var cancel context.CancelFunc
		if timeout > 0 {
			ctx, cancel = context.WithTimeout(ctx, timeout)
		}
		cmd := exec.CommandContext(ctx, "docker", "pull", img)
		cmd.Stdout = os.Stdout
		cmd.Stderr = os.Stderr
		err := cmd.Run()
		if cancel != nil {
			cancel()
		}
		if err != nil {
			fmt.Printf("   [!] Warning: docker pull %s failed (%v); build will retry if needed.\n", img, err)
		}
	}
}

func runRepoTrial(baseDir string, spec RepoSpec, trial int, useNixpacks, noCache, verbose bool, timeout time.Duration) TrialResult {
	repoDir := filepath.Join(baseDir, fmt.Sprintf("trial_%d_repo_%d", trial, spec.ID))
	os.RemoveAll(repoDir)
	if err := os.MkdirAll(repoDir, 0755); err != nil {
		return TrialResult{
			Repo:     spec,
			Trial:    trial,
			Naive:    EngineMeasurement{ErrMsg: err.Error()},
			Nixpacks: EngineMeasurement{Skipped: !useNixpacks},
			Deploify: EngineMeasurement{ErrMsg: err.Error()},
		}
	}
	if err := generateRepoFiles(repoDir, spec); err != nil {
		return TrialResult{
			Repo:     spec,
			Trial:    trial,
			Naive:    EngineMeasurement{ErrMsg: err.Error()},
			Nixpacks: EngineMeasurement{Skipped: !useNixpacks},
			Deploify: EngineMeasurement{ErrMsg: err.Error()},
		}
	}

	fmt.Printf("--- [Trial %d] Repository %d (%s / %s) ---\n", trial, spec.ID, spec.Category, spec.Stack)

	naiveImg := fmt.Sprintf("bench_naive_t%d_r%d", trial, spec.ID)
	deploifyImg := fmt.Sprintf("bench_deploify_t%d_r%d", trial, spec.ID)
	nixpacksImg := fmt.Sprintf("bench_nixpacks_t%d_r%d", trial, spec.ID)
	defer removeImages(naiveImg, deploifyImg, nixpacksImg)

	naivePort := 3000
	if spec.Stack == stackGoAlpine {
		naivePort = 8080
	}
	fmt.Println("  [1/3] Naive (Docker): building & verifying...")
	naiveRes := evaluateDockerBuild(repoDir, "Dockerfile.naive", naiveImg, fmt.Sprintf("bench_naive_c_%d", spec.ID), 18100+spec.ID, naivePort, noCache, verbose, timeout)
	printEngineResult("  [1/3] Naive", naiveRes)

	var nixRes EngineMeasurement
	if useNixpacks {
		fmt.Println("  [2/3] Nixpacks (SOTA): building & verifying...")
		nixRes = evaluateNixpacksBuild(repoDir, nixpacksImg, fmt.Sprintf("bench_nix_c_%d", spec.ID), 18200+spec.ID, spec.Port, noCache, verbose, timeout)
	} else {
		nixRes = EngineMeasurement{Skipped: true}
	}
	printEngineResult("  [2/3] Nixpacks", nixRes)

	fmt.Println("  [3/3] Deploify: building & verifying...")
	deploifyRes := evaluateDockerBuild(repoDir, "Dockerfile.deploify", deploifyImg, fmt.Sprintf("bench_dep_c_%d", spec.ID), 18300+spec.ID, spec.Port, noCache, verbose, timeout)
	printEngineResult("  [3/3] Deploify", deploifyRes)

	fmt.Printf("  -> Naive: %.2f MB (%.1fs, ok=%v) | Nixpacks: %s | Deploify: %.2f MB (%.1fs, ok=%v)\n",
		naiveRes.SizeMB, naiveRes.TimeSec, naiveRes.Passed,
		formatNixSummary(nixRes),
		deploifyRes.SizeMB, deploifyRes.TimeSec, deploifyRes.Passed)

	return TrialResult{
		Repo:     spec,
		Trial:    trial,
		Naive:    naiveRes,
		Nixpacks: nixRes,
		Deploify: deploifyRes,
	}
}

func printEngineResult(label string, m EngineMeasurement) {
	if m.Skipped {
		fmt.Printf("%s -> skipped\n", label)
		return
	}
	if m.ErrMsg != "" {
		fmt.Printf("%s -> %.2f MB (%.1fs, ok=%v) | err: %s\n", label, m.SizeMB, m.TimeSec, m.Passed, m.ErrMsg)
		return
	}
	fmt.Printf("%s -> %.2f MB (%.1fs, ok=%v)\n", label, m.SizeMB, m.TimeSec, m.Passed)
}

func formatNixSummary(m EngineMeasurement) string {
	if m.Skipped {
		return "skipped"
	}
	return fmt.Sprintf("%.2f MB (%.1fs, ok=%v)", m.SizeMB, m.TimeSec, m.Passed)
}

type lockedBuffer struct {
	mu     sync.Mutex
	buf    bytes.Buffer
	mirror io.Writer
}

func (w *lockedBuffer) Write(p []byte) (int, error) {
	w.mu.Lock()
	defer w.mu.Unlock()
	if w.mirror != nil {
		_, _ = w.mirror.Write(p)
	}
	return w.buf.Write(p)
}

func runBuildCommand(timeout time.Duration, verbose bool, bin string, args ...string) (float64, []byte, error) {
	ctx := context.Background()
	var cancel context.CancelFunc
	if timeout > 0 {
		ctx, cancel = context.WithTimeout(ctx, timeout)
		defer cancel()
	}
	cmd := exec.CommandContext(ctx, bin, args...)
	var outWriter lockedBuffer
	if verbose {
		outWriter.mirror = os.Stdout
	}
	cmd.Stdout = &outWriter
	cmd.Stderr = &outWriter

	start := time.Now()
	err := cmd.Run()
	elapsed := time.Since(start).Seconds()
	if ctx.Err() == context.DeadlineExceeded {
		return elapsed, outWriter.buf.Bytes(), fmt.Errorf("timed out after %s", timeout)
	}
	return elapsed, outWriter.buf.Bytes(), err
}

func evaluateDockerBuild(repoDir, dockerfileName, imageName, containerName string, hostPort, fallbackPort int, noCache, verbose bool, timeout time.Duration) EngineMeasurement {
	args := []string{"build"}
	if verbose {
		args = append(args, "--progress=plain")
	}
	if noCache {
		args = append(args, "--no-cache")
	}
	args = append(args, "-t", imageName, "-f", filepath.Join(repoDir, dockerfileName), repoDir)

	elapsed, out, err := runBuildCommand(timeout, verbose, "docker", args...)
	if err != nil {
		return EngineMeasurement{TimeSec: elapsed, ErrMsg: fmt.Sprintf("build failed: %v: %s", err, compactOutput(out))}
	}

	return inspectAndVerifyContainer(imageName, containerName, hostPort, fallbackPort, elapsed)
}

func evaluateNixpacksBuild(repoDir, imageName, containerName string, hostPort, fallbackPort int, noCache, verbose bool, timeout time.Duration) EngineMeasurement {
	args := []string{"build", repoDir, "--name", imageName}
	if noCache {
		args = append(args, "--no-cache")
	}
	elapsed, out, err := runBuildCommand(timeout, verbose, "nixpacks", args...)
	if err != nil {
		return EngineMeasurement{TimeSec: elapsed, ErrMsg: fmt.Sprintf("nixpacks failed: %v: %s", err, compactOutput(out))}
	}

	return inspectAndVerifyContainer(imageName, containerName, hostPort, fallbackPort, elapsed)
}

func inspectAndVerifyContainer(imageName, containerName string, hostPort, fallbackPort int, buildSec float64) EngineMeasurement {
	sizeMB := getDockerImageSizeMB(imageName)
	containerPort := detectExposedPort(imageName, fallbackPort)
	passed, runErr := testContainer(imageName, containerName, hostPort, containerPort)
	return EngineMeasurement{
		SizeMB:  sizeMB,
		TimeSec: buildSec,
		Passed:  passed,
		ErrMsg:  runErr,
	}
}

func detectExposedPort(imageName string, fallback int) int {
	out, err := exec.Command("docker", "image", "inspect", imageName, "--format", "{{json .Config.ExposedPorts}}").Output()
	if err != nil {
		return fallback
	}
	raw := strings.TrimSpace(string(out))
	if raw == "" || raw == "null" || raw == "{}" {
		return fallback
	}
	var ports map[string]interface{}
	if err := json.Unmarshal([]byte(raw), &ports); err != nil {
		return fallback
	}
	for key := range ports {
		part := strings.Split(key, "/")[0]
		if p, convErr := strconv.Atoi(part); convErr == nil && p > 0 {
			return p
		}
	}
	return fallback
}

func getDockerImageSizeMB(imageName string) float64 {
	out, err := exec.Command("docker", "image", "inspect", imageName, "--format", "{{.Size}}").Output()
	if err != nil {
		return 0
	}
	sizeBytes, err := strconv.ParseFloat(strings.TrimSpace(string(out)), 64)
	if err != nil {
		return 0
	}
	return sizeBytes / (1024 * 1024)
}

func testContainer(imageName, containerName string, hostPort, containerPort int) (bool, string) {
	exec.Command("docker", "rm", "-f", containerName).Run()
	defer exec.Command("docker", "rm", "-f", containerName).Run()

	portMap := fmt.Sprintf("%d:%d", hostPort, containerPort)
	out, err := exec.Command(
		"docker", "run", "-d", "--name", containerName,
		"-e", fmt.Sprintf("PORT=%d", containerPort),
		"-p", portMap,
		imageName,
	).CombinedOutput()
	if err != nil {
		return false, fmt.Sprintf("run failed: %v: %s", err, compactOutput(out))
	}

	url := fmt.Sprintf("http://localhost:%d", hostPort)
	client := http.Client{Timeout: 2 * time.Second}

	for i := 0; i < 20; i++ {
		resp, reqErr := client.Get(url)
		if reqErr == nil {
			bodyBytes, _ := io.ReadAll(resp.Body)
			resp.Body.Close()
			if resp.StatusCode == 200 && strings.Contains(string(bodyBytes), "Deploify") {
				return true, ""
			}
		}
		time.Sleep(1 * time.Second)
	}

	logsOut, _ := exec.Command("docker", "logs", "--tail", "25", containerName).CombinedOutput()
	return false, fmt.Sprintf("http timeout on %s; logs: %s", url, compactOutput(logsOut))
}

func removeImages(names ...string) {
	args := append([]string{"rmi", "-f"}, names...)
	exec.Command("docker", args...).Run()
}

func compactOutput(b []byte) string {
	s := strings.TrimSpace(string(b))
	s = strings.ReplaceAll(s, "\r\n", " | ")
	s = strings.ReplaceAll(s, "\n", " | ")
	if len(s) > 240 {
		return s[len(s)-240:]
	}
	return s
}

// buildHeavyJSDeps selects deterministic pure-JS/TS dependencies without native addons or deprecated v2 SDKs.
func buildHeavyJSDeps(index int) string {
	deps := ""
	if index%2 == 0 {
		deps += `, "lodash": "^4.17.21", "axios": "^1.6.8"`
	}
	if index%3 == 0 {
		deps += `, "date-fns": "^3.6.0", "zod": "^3.23.8"`
	}
	if index%4 == 0 {
		deps += `, "clsx": "^2.1.1", "tailwind-merge": "^2.3.0"`
	}
	if index == 5 || index == 15 {
		deps += `, "typescript": "^5.4.5", "@aws-sdk/client-s3": "^3.550.0"`
	}
	return deps
}

func staticCopyCommand(outDir string) string {
	candidates := []string{outDir}
	seen := map[string]bool{outDir: true}
	for _, fallback := range []string{"dist", "build", "out"} {
		if !seen[fallback] {
			seen[fallback] = true
			candidates = append(candidates, fallback)
		}
	}
	branches := make([]string, 0, len(candidates))
	for i, dir := range candidates {
		kw := "elif"
		if i == 0 {
			kw = "if"
		}
		branches = append(branches, fmt.Sprintf(`%s [ -d "%s" ]; then cp -r "%s" /deploify_out`, kw, dir, dir))
	}
	return "rm -rf /deploify_out && (" + strings.Join(branches, "; ") + "; else exit 1; fi)"
}

// synthesizeNodeStaticDockerfiles produces Naive vs. deployer-aligned Deploify Dockerfiles for static apps.
func synthesizeNodeStaticDockerfiles(outDir string) (naive, deploify string) {
	naive = fmt.Sprintf(`FROM node:20-slim
WORKDIR /app
COPY package.json ./
RUN %s && npm install --no-audit --no-fund
COPY . .
RUN npm run build
RUN npm install -g serve
EXPOSE 3000
CMD ["serve", "-s", "%s", "-l", "3000"]
`, npmRetryCmd, outDir)

	// Mirrors backend-deploify/internals/deployer/engine.go static_site synthesis
	deploify = fmt.Sprintf(`FROM node:20-alpine AS builder
WORKDIR /app
COPY . .
RUN %s && npm install --no-audit --no-fund
RUN npm run build
RUN %s
FROM nginx:alpine
COPY --from=builder /deploify_out /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
`, npmRetryCmd, staticCopyCommand(outDir))
	return naive, deploify
}

// synthesizeNodeExpressDockerfiles produces Naive (full Debian + devDeps) vs. Deploify (Alpine production).
func synthesizeNodeExpressDockerfiles() (naive, deploify string) {
	naive = fmt.Sprintf(`FROM node:20
WORKDIR /app
COPY package.json ./
RUN %s && npm install --no-audit --no-fund
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]
`, npmRetryCmd)
	deploify = fmt.Sprintf(`FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json ./
RUN %s && npm install --omit=dev --no-audit --no-fund
COPY . .

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app ./
ENV PORT=3000
EXPOSE 3000
CMD ["sh", "-c", "node server.js"]
`, npmRetryCmd)
	return naive, deploify
}

// synthesizeGoDockerfiles produces Naive (single-stage full Debian SDK) vs. two-stage Go Alpine build.
func synthesizeGoDockerfiles() (naive, deploify string) {
	naive = `FROM golang:1.22
WORKDIR /app
COPY . .
RUN go build -o app .
EXPOSE 8080
CMD ["./app"]
`
	// Mirrors backend-deploify/internals/deployer/engine.go generateGoDockerfile
	deploify = `FROM golang:1.22-alpine AS builder
WORKDIR /app
COPY . .
ENV CGO_ENABLED=0 GOOS=linux
RUN go build -ldflags="-s -w" -o app .
FROM alpine:3.19
RUN apk --no-cache add ca-certificates
WORKDIR /app
COPY --from=builder /app/app /app/app
ENV PORT=8080
EXPOSE 8080
CMD ["sh", "-c", "./app"]
`
	return naive, deploify
}

func generateRepoFiles(dir string, spec RepoSpec) error {
	heavyDeps := buildHeavyJSDeps(spec.ID)

	switch spec.Category {
	case categoryStaticSite:
		outDir := spec.OutDir
		if outDir == "" {
			outDir = "build"
		}
		packageJSON := fmt.Sprintf(`{
  "name": "static-bench-%d",
  "version": "1.0.0",
  "dependencies": { "react": "^18.3.1", "react-dom": "^18.3.1", "serve": "^14.2.1"%s },
  "scripts": {
    "build": "mkdir -p %s && echo '<h1>Deploify Static Benchmark %d (%s)</h1>' > %s/index.html",
    "start": "serve -s %s -l ${PORT:-3000}"
  }
}`, spec.ID, heavyDeps, outDir, spec.ID, spec.Stack, outDir, outDir)
		if err := os.WriteFile(filepath.Join(dir, ".npmrc"), []byte(npmrcBody), 0644); err != nil {
			return err
		}
		if err := os.WriteFile(filepath.Join(dir, "package.json"), []byte(packageJSON), 0644); err != nil {
			return err
		}
		naive, deploify := synthesizeNodeStaticDockerfiles(outDir)
		if err := os.WriteFile(filepath.Join(dir, "Dockerfile.naive"), []byte(naive), 0644); err != nil {
			return err
		}
		return os.WriteFile(filepath.Join(dir, "Dockerfile.deploify"), []byte(deploify), 0644)

	case categoryWebServer:
		if spec.Stack == stackGoAlpine {
			goMod := fmt.Sprintf("module benchmark_go_repo_%d\n\ngo 1.22\n", spec.ID)
			mainGo := fmt.Sprintf(`package main

import (
	"fmt"
	"net/http"
	"os"
)

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	http.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		fmt.Fprintf(w, "Deploify Go Web Server %%d", %d)
	})
	_ = http.ListenAndServe(":"+port, nil)
}
`, spec.ID)
			if err := os.WriteFile(filepath.Join(dir, "go.mod"), []byte(goMod), 0644); err != nil {
				return err
			}
			if err := os.WriteFile(filepath.Join(dir, "main.go"), []byte(mainGo), 0644); err != nil {
				return err
			}
			naive, deploify := synthesizeGoDockerfiles()
			if err := os.WriteFile(filepath.Join(dir, "Dockerfile.naive"), []byte(naive), 0644); err != nil {
				return err
			}
			return os.WriteFile(filepath.Join(dir, "Dockerfile.deploify"), []byte(deploify), 0644)
		}

		// Node/Express Web Server
		packageJSON := fmt.Sprintf(`{
  "name": "express-bench-%d",
  "version": "1.0.0",
  "dependencies": { "express": "^4.19.2", "cors": "^2.8.5", "dotenv": "^16.4.5"%s },
  "devDependencies": { "typescript": "^5.4.5", "nodemon": "^3.1.0", "eslint": "^8.57.0" },
  "scripts": { "start": "node server.js" }
}`, spec.ID, heavyDeps)
		serverJS := fmt.Sprintf(`const http = require('http');
const port = parseInt(process.env.PORT || '3000', 10);
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Deploify Web Server %d');
});
server.listen(port, '0.0.0.0', () => console.log('Listening on ' + port));
`, spec.ID)
		if err := os.WriteFile(filepath.Join(dir, ".npmrc"), []byte(npmrcBody), 0644); err != nil {
			return err
		}
		if err := os.WriteFile(filepath.Join(dir, "package.json"), []byte(packageJSON), 0644); err != nil {
			return err
		}
		if err := os.WriteFile(filepath.Join(dir, "server.js"), []byte(serverJS), 0644); err != nil {
			return err
		}
		naive, deploify := synthesizeNodeExpressDockerfiles()
		if err := os.WriteFile(filepath.Join(dir, "Dockerfile.naive"), []byte(naive), 0644); err != nil {
			return err
		}
		return os.WriteFile(filepath.Join(dir, "Dockerfile.deploify"), []byte(deploify), 0644)
	}
	return nil
}

func writeBenchmarkCSV(path string, results []TrialResult) error {
	f, err := os.Create(path)
	if err != nil {
		return err
	}
	defer f.Close()

	w := csv.NewWriter(f)
	if err := w.Write([]string{
		"Trial", "Repository ID", "Category", "Stack",
		"Naive Size (MB)", "Naive Time (s)", "Naive Passed",
		"Nixpacks Size (MB)", "Nixpacks Time (s)", "Nixpacks Passed",
		"Deploify Size (MB)", "Deploify Time (s)", "Deploify Passed",
	}); err != nil {
		return err
	}

	for _, r := range results {
		nixSize, nixTime, nixPassed := "skipped", "skipped", "skipped"
		if !r.Nixpacks.Skipped {
			nixSize = fmt.Sprintf("%.2f", r.Nixpacks.SizeMB)
			nixTime = fmt.Sprintf("%.2f", r.Nixpacks.TimeSec)
			nixPassed = fmt.Sprintf("%v", r.Nixpacks.Passed)
		}
		row := []string{
			strconv.Itoa(r.Trial),
			fmt.Sprintf("repo_%d", r.Repo.ID),
			r.Repo.Category,
			r.Repo.Stack,
			fmt.Sprintf("%.2f", r.Naive.SizeMB),
			fmt.Sprintf("%.2f", r.Naive.TimeSec),
			fmt.Sprintf("%v", r.Naive.Passed),
			nixSize,
			nixTime,
			nixPassed,
			fmt.Sprintf("%.2f", r.Deploify.SizeMB),
			fmt.Sprintf("%.2f", r.Deploify.TimeSec),
			fmt.Sprintf("%v", r.Deploify.Passed),
		}
		if err := w.Write(row); err != nil {
			return err
		}
	}
	w.Flush()
	return w.Error()
}

type groupSummary struct {
	Count         int
	NaiveSizes    []float64
	NixpacksSizes []float64
	DeploifySizes []float64
	NaivePass     int
	NixpacksPass  int
	NixpacksTotal int
	DeploifyPass  int
}

func summarizeByCategory(results []TrialResult) map[string]*groupSummary {
	groups := map[string]*groupSummary{
		categoryStaticSite: {},
		categoryWebServer:  {},
		stackGoAlpine:      {},
		stackNodeExpress:   {},
	}
	addTo := func(key string, r TrialResult) {
		g := groups[key]
		g.Count++
		if r.Naive.SizeMB > 0 {
			g.NaiveSizes = append(g.NaiveSizes, r.Naive.SizeMB)
		}
		if r.Deploify.SizeMB > 0 {
			g.DeploifySizes = append(g.DeploifySizes, r.Deploify.SizeMB)
		}
		if r.Naive.Passed {
			g.NaivePass++
		}
		if r.Deploify.Passed {
			g.DeploifyPass++
		}
		if !r.Nixpacks.Skipped {
			g.NixpacksTotal++
			if r.Nixpacks.SizeMB > 0 {
				g.NixpacksSizes = append(g.NixpacksSizes, r.Nixpacks.SizeMB)
			}
			if r.Nixpacks.Passed {
				g.NixpacksPass++
			}
		}
	}

	for _, r := range results {
		addTo(r.Repo.Category, r)
		if r.Repo.Category == categoryWebServer {
			addTo(r.Repo.Stack, r)
		}
	}
	return groups
}

func meanAndSD(vals []float64) (mean, sd float64) {
	if len(vals) == 0 {
		return 0, 0
	}
	var sum float64
	for _, v := range vals {
		sum += v
	}
	mean = sum / float64(len(vals))
	if len(vals) < 2 {
		return mean, 0
	}
	var sqDiff float64
	for _, v := range vals {
		d := v - mean
		sqDiff += d * d
	}
	return mean, math.Sqrt(sqDiff / float64(len(vals)-1))
}

func printSummaryTable(results []TrialResult, useNixpacks bool, outCSV string) {
	fmt.Println("\n==================================================================================================")
	fmt.Printf("BENCHMARK COMPLETE - RAW DATA SAVED TO %s\n", outCSV)
	fmt.Println("==================================================================================================")

	groups := summarizeByCategory(results)
	order := []string{categoryStaticSite, categoryWebServer, stackNodeExpress, stackGoAlpine}
	fmt.Printf("%-18s %-20s %-20s %-20s %-14s\n", "Group", "Naive (MB)", "Nixpacks (MB)", "Deploify (MB)", "Deploify Pass")
	fmt.Println("--------------------------------------------------------------------------------------------------")
	for _, k := range order {
		g := groups[k]
		if g.Count == 0 {
			continue
		}
		nMean, nSD := meanAndSD(g.NaiveSizes)
		dMean, dSD := meanAndSD(g.DeploifySizes)
		nixStr := "skipped"
		if useNixpacks && g.NixpacksTotal > 0 {
			xMean, xSD := meanAndSD(g.NixpacksSizes)
			nixStr = fmt.Sprintf("%.2f +/- %.2f", xMean, xSD)
		}
		fmt.Printf("%-18s %-20s %-20s %-20s %d/%d\n",
			k,
			fmt.Sprintf("%.2f +/- %.2f", nMean, nSD),
			nixStr,
			fmt.Sprintf("%.2f +/- %.2f", dMean, dSD),
			g.DeploifyPass, g.Count,
		)
	}
	fmt.Println("==================================================================================================")
}
