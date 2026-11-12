package main

import (
	"fmt"
	"io"
	"net/http"
	"os/exec"
	"time"
)

func main() {
	exec.Command("docker", "network", "create", "deploify-test-net").Run()
	defer exec.Command("docker", "network", "rm", "deploify-test-net").Run()

	exec.Command("docker", "rm", "-f", "deploify-debug-traefik", "deploify-debug-svc-1").Run()
	defer exec.Command("docker", "rm", "-f", "deploify-debug-traefik", "deploify-debug-svc-1").Run()

	cmd := exec.Command("docker", "run", "-d", "--name", "deploify-debug-traefik",
		"--network", "deploify-test-net", "-p", "18000:80",
		"-v", "/var/run/docker.sock:/var/run/docker.sock",
		"traefik:v2.11", "--providers.docker=true", "--providers.docker.network=deploify-test-net", "--entrypoints.web.address=:80")

	if out, err := cmd.CombinedOutput(); err != nil {
		fmt.Printf("Failed to start Traefik: %v\n%s\n", err, string(out))
		return
	}
	time.Sleep(3 * time.Second)

	svcName := "deploify-debug-svc-1"
	routePath := "/svc-1"
	url := fmt.Sprintf("http://localhost:18000%s", routePath)

	labelRule := fmt.Sprintf("traefik.http.routers.%s.rule=PathPrefix(`%s`)", svcName, routePath)

	err := exec.Command("docker", "run", "-d", "--name", svcName,
		"--network", "deploify-test-net",
		"--label", "traefik.enable=true",
		"--label", labelRule,
		"traefik/whoami").Run()

	if err != nil {
		fmt.Println("Failed to start whoami:", err)
		return
	}

	time.Sleep(3 * time.Second)

	resp, err := http.Get(url)
	if err != nil {
		fmt.Println("HTTP GET err:", err)
	} else {
		defer resp.Body.Close()
		fmt.Println("Status:", resp.StatusCode)
		body, _ := io.ReadAll(resp.Body)
		fmt.Println("Body length:", len(body))
	}

	out, _ := exec.Command("docker", "logs", "deploify-debug-traefik").CombinedOutput()
	fmt.Println("Traefik Logs:\n", string(out))
}
