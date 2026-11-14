package main

import (
	"fmt"
	"io"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
	"strings"
	"time"
)

func main() {
	fmt.Println("Starting Section 5.5 Single-Repo Sanity Check (Dockerfile Synthesis Quality)...")

	testDir := "docker_test_app"
	if err := os.MkdirAll(testDir, 0755); err != nil {
		fmt.Printf("Failed to create %s: %v\n", testDir, err)
		return
	}
	defer os.RemoveAll(testDir)

	packageJSON := `{
  "name": "static-test-app",
  "version": "1.0.0",
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "scripts": {
    "build": "mkdir -p build && echo '<h1>Deploify Synthesis Correctness Test</h1>' > build/index.html"
  }
}`
	if err := os.WriteFile(filepath.Join(testDir, "package.json"), []byte(packageJSON), 0644); err != nil {
		fmt.Printf("Failed to write package.json: %v\n", err)
		return
	}

	naiveDockerfile := `FROM node:20-slim
WORKDIR /app
COPY package.json ./
RUN npm install --no-audit --no-fund
COPY . .
RUN npm run build
RUN npm install -g serve
EXPOSE 3000
CMD ["serve", "-s", "build", "-l", "3000"]
`
	if err := os.WriteFile(filepath.Join(testDir, "Dockerfile.naive"), []byte(naiveDockerfile), 0644); err != nil {
		fmt.Printf("Failed to write Dockerfile.naive: %v\n", err)
		return
	}

	deploifyDockerfile := `FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json ./
RUN npm install --no-audit --no-fund
COPY . .
RUN npm run build
RUN rm -rf /deploify_out && ([ -d "dist" ] && cp -r "dist" /deploify_out || [ -d "build" ] && cp -r "build" /deploify_out || [ -d "out" ] && cp -r "out" /deploify_out)

FROM nginx:alpine
COPY --from=builder /deploify_out /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
`
	if err := os.WriteFile(filepath.Join(testDir, "Dockerfile.deploify"), []byte(deploifyDockerfile), 0644); err != nil {
		fmt.Printf("Failed to write Dockerfile.deploify: %v\n", err)
		return
	}

	exec.Command("docker", "rm", "-f", "naive-container", "deploify-container").Run()
	defer exec.Command("docker", "rm", "-f", "naive-container", "deploify-container").Run()
	defer exec.Command("docker", "rmi", "-f", "naive-test-app", "deploify-test-app").Run()

	fmt.Println("-> Building Naive Single-Stage Docker Image...")
	startNaive := time.Now()
	if out, err := exec.Command("docker", "build", "--no-cache", "-t", "naive-test-app", "-f", filepath.Join(testDir, "Dockerfile.naive"), testDir).CombinedOutput(); err != nil {
		fmt.Printf("Naive build failed: %v\n%s\n", err, string(out))
		return
	}
	naiveTime := time.Since(startNaive)

	fmt.Println("\n-> Building Deploify Multi-Stage Docker Image...")
	startDeploify := time.Now()
	if out, err := exec.Command("docker", "build", "--no-cache", "-t", "deploify-test-app", "-f", filepath.Join(testDir, "Dockerfile.deploify"), testDir).CombinedOutput(); err != nil {
		fmt.Printf("Deploify build failed: %v\n%s\n", err, string(out))
		return
	}
	deploifyTime := time.Since(startDeploify)

	naiveSizeMB := getDockerImageSizeMB("naive-test-app")
	deploifySizeMB := getDockerImageSizeMB("deploify-test-app")

	if out, err := exec.Command("docker", "run", "-d", "--name", "naive-container", "-p", "18092:3000", "naive-test-app").CombinedOutput(); err != nil {
		fmt.Printf("Failed to start naive-container: %v\n%s\n", err, string(out))
	}
	if out, err := exec.Command("docker", "run", "-d", "--name", "deploify-container", "-p", "18093:80", "deploify-test-app").CombinedOutput(); err != nil {
		fmt.Printf("Failed to start deploify-container: %v\n%s\n", err, string(out))
	}

	naiveCorrect := pollHTTP("http://localhost:18092")
	deploifyCorrect := pollHTTP("http://localhost:18093")

	fmt.Println("\n=======================================================================================")
	fmt.Println("Section 5.5: Dockerfile Synthesis Quality & Correctness Benchmark")
	fmt.Println("=======================================================================================")
	fmt.Printf("%-25s %-15s %-15s %-15s %-15s\n", "Approach", "Image Size", "Build Time", "Correctness", "Architecture")
	fmt.Println("---------------------------------------------------------------------------------------")
	fmt.Printf("%-25s %-15.2f %-15.2f %-15v %-15s\n", "Naive (Single-Stage)", naiveSizeMB, naiveTime.Seconds(), naiveCorrect, "Node.js Base")
	fmt.Printf("%-25s %-15.2f %-15.2f %-15v %-15s\n", "Deploify (Multi-Stage)", deploifySizeMB, deploifyTime.Seconds(), deploifyCorrect, "Nginx Alpine")
	fmt.Println("---------------------------------------------------------------------------------------")
	if deploifySizeMB > 0 {
		fmt.Printf("RESULTS: Deploify achieved a %.1fx reduction in final image size!\n", naiveSizeMB/deploifySizeMB)
	}
	fmt.Println("=======================================================================================")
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

func pollHTTP(url string) bool {
	client := http.Client{Timeout: 2 * time.Second}
	for i := 0; i < 15; i++ {
		resp, err := client.Get(url)
		if err == nil {
			bodyBytes, _ := io.ReadAll(resp.Body)
			resp.Body.Close()
			if resp.StatusCode == 200 && strings.Contains(string(bodyBytes), "Deploify") {
				return true
			}
		}
		time.Sleep(1 * time.Second)
	}
	return false
}

