package deployer

import (
	"strings"
	"testing"
)

func TestGenerateDockerfile_StaticSiteFallbacks(t *testing.T) {
	tests := []struct {
		name           string
		cfg            DeployConfig
		wantSubstrings []string
	}{
		{
			name: "vite dist with fallback candidates",
			cfg: DeployConfig{
				ServiceType:     "static_site",
				Runtime:         "node",
				RuntimeVersion:  "20",
				InstallCommand:  "npm install",
				BuildCommand:    "npm run build",
				OutputDirectory: "dist",
				EnvVars: map[string]string{
					"VITE_API_URL": "https://api.example.com",
					"APP_ENV":      "production",
				},
			},
			wantSubstrings: []string{
				"FROM node:20-alpine AS builder",
				"ARG APP_ENV\nENV APP_ENV=$APP_ENV\nARG VITE_API_URL\nENV VITE_API_URL=$VITE_API_URL",
				"RUN npm install",
				"RUN npm run build",
				`rm -rf /deploify_out && (if [ -d "dist" ]; then cp -r "dist" /deploify_out; elif [ -d "build" ]; then cp -r "build" /deploify_out; elif [ -d "out" ]; then cp -r "out" /deploify_out; else exit 1; fi)`,
				"FROM nginx:alpine",
				"COPY --from=builder /deploify_out /usr/share/nginx/html",
				"EXPOSE 80",
			},
		},
		{
			name: "cra build output prioritizes build directory",
			cfg: DeployConfig{
				ServiceType:     "static_site",
				Runtime:         "node",
				InstallCommand:  "npm install",
				BuildCommand:    "npm run build",
				OutputDirectory: "./build/",
			},
			wantSubstrings: []string{
				"FROM node:20-alpine AS builder",
				`rm -rf /deploify_out && (if [ -d "build" ]; then cp -r "build" /deploify_out; elif [ -d "dist" ]; then cp -r "dist" /deploify_out; elif [ -d "out" ]; then cp -r "out" /deploify_out; else exit 1; fi)`,
				"COPY --from=builder /deploify_out /usr/share/nginx/html",
			},
		},
		{
			name: "root static site preserves dot output dir",
			cfg: DeployConfig{
				ServiceType:     "static_site",
				Runtime:         "node",
				OutputDirectory: "./",
			},
			wantSubstrings: []string{
				`rm -rf /deploify_out && (if [ -d "." ]; then cp -r "." /deploify_out;`,
			},
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			got := generateDockerfile(tc.cfg)
			for _, sub := range tc.wantSubstrings {
				if !strings.Contains(got, sub) {
					t.Fatalf("expected Dockerfile to contain %q\ngot:\n%s", sub, got)
				}
			}
		})
	}
}

func TestGenerateDockerfile_GoTwoStageAlpine(t *testing.T) {
	tests := []struct {
		name           string
		cfg            DeployConfig
		wantSubstrings []string
	}{
		{
			name: "root package main with version 1.22",
			cfg: DeployConfig{
				ServiceType:    "web_server",
				Runtime:        "go",
				RuntimeVersion: "1.22",
				BuildCommand:   "go build -o app .",
				StartCommand:   "./app",
				Port:           8080,
			},
			wantSubstrings: []string{
				"FROM golang:1.22-alpine AS builder",
				"ENV CGO_ENABLED=0 GOOS=linux",
				`RUN go build -ldflags="-s -w" -o app .`,
				"FROM alpine:3.19",
				"RUN apk --no-cache add ca-certificates",
				"COPY --from=builder /app/app /app/app",
				"ENV PORT=8080\nEXPOSE 8080",
				`CMD ["sh", "-c", "./app"]`,
			},
		},
		{
			name: "cmd subdir entrypoint with Go 1.25",
			cfg: DeployConfig{
				ServiceType:    "web_server",
				Runtime:        "go",
				RuntimeVersion: "1.25",
				BuildCommand:   "go build -o app ./cmd/api",
				StartCommand:   "./app",
				Port:           8080,
			},
			wantSubstrings: []string{
				"FROM golang:1.25-alpine AS builder",
				`RUN go build -ldflags="-s -w" -o app ./cmd/api`,
				"COPY --from=builder /app/app /app/app",
			},
		},
		{
			name: "omitted output flag injects -o app",
			cfg: DeployConfig{
				ServiceType:  "web_server",
				Runtime:      "go",
				BuildCommand: "go build .",
			},
			wantSubstrings: []string{
				"FROM golang:1.22-alpine AS builder",
				`RUN go build -ldflags="-s -w" -o app .`,
				"COPY --from=builder /app/app /app/app",
				`CMD ["sh", "-c", "./app"]`,
			},
		},
		{
			name: "custom output binary path in cmd",
			cfg: DeployConfig{
				ServiceType:  "web_server",
				Runtime:      "go",
				BuildCommand: `go build -ldflags="-s -w" -o /app/server ./cmd/server`,
				Port:         9090,
			},
			wantSubstrings: []string{
				"COPY --from=builder /app/server /app/server",
				"ENV PORT=9090\nEXPOSE 9090",
				`CMD ["sh", "-c", "./server"]`,
			},
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			got := generateDockerfile(tc.cfg)
			for _, sub := range tc.wantSubstrings {
				if !strings.Contains(got, sub) {
					t.Fatalf("expected Go Dockerfile to contain %q\ngot:\n%s", sub, got)
				}
			}
		})
	}
}

func TestGenerateDockerfile_WebServerOtherRuntimes(t *testing.T) {
	nodeDF := generateDockerfile(DeployConfig{
		ServiceType:    "web_server",
		Runtime:        "node",
		RuntimeVersion: "20",
		InstallCommand: "npm install",
		BuildCommand:   "npm run build",
		StartCommand:   "npm start",
		Port:           3000,
	})
	if !strings.Contains(nodeDF, "FROM node:20-alpine") || !strings.Contains(nodeDF, `CMD ["sh", "-c", "npm start"]`) {
		t.Fatalf("unexpected node Dockerfile:\n%s", nodeDF)
	}

	pyDF := generateDockerfile(DeployConfig{
		ServiceType:    "web_server",
		Runtime:        "python",
		RuntimeVersion: "3.12",
		InstallCommand: "pip install -r requirements.txt",
		StartCommand:   "uvicorn main:app --host 0.0.0.0 --port 8000",
		Port:           8000,
	})
	if !strings.Contains(pyDF, "FROM python:3.12-alpine") || !strings.Contains(pyDF, "EXPOSE 8000") {
		t.Fatalf("unexpected python Dockerfile:\n%s", pyDF)
	}
}

func TestServiceContainerName_AndEmptyRemove(t *testing.T) {
	if got := ServiceContainerName("  abc-123  "); got != "deploify-svc-abc-123" {
		t.Fatalf("ServiceContainerName returned %q, want %q", got, "deploify-svc-abc-123")
	}
	e := NewEngine(nil)
	if err := e.RemoveServiceContainer(nil, "   "); err != nil {
		t.Fatalf("expected nil for empty serviceID, got %v", err)
	}
}

func TestBuildTraefikRouting_DevAndProd(t *testing.T) {
	devLabels, devURL := buildTraefikRouting("dev", "deploify-svc-1", "my-app", []string{"custom.local"}, 8080)
	if devURL != "http://my-app.localhost" {
		t.Fatalf("dev deployment URL = %q, want %q", devURL, "http://my-app.localhost")
	}
	joinedDev := strings.Join(devLabels, "\n")
	for _, want := range []string{
		"traefik.http.routers.deploify-svc-1.rule=Host(`my-app.localhost`) || Host(`my-app.deploify.cloud`) || Host(`custom.local`)",
		"traefik.http.routers.deploify-svc-1.entrypoints=web",
		"traefik.http.services.deploify-svc-1.loadbalancer.server.port=8080",
	} {
		if !strings.Contains(joinedDev, want) {
			t.Fatalf("dev labels missing %q:\n%s", want, joinedDev)
		}
	}
	if strings.Contains(joinedDev, "myresolver") || strings.Contains(joinedDev, "websecure") {
		t.Fatalf("dev labels must not require prod ACME resolver/websecure:\n%s", joinedDev)
	}

	prodLabels, prodURL := buildTraefikRouting("prod", "deploify-svc-1", "my-app", nil, 3000)
	if prodURL != "https://my-app.deploify.cloud" {
		t.Fatalf("prod deployment URL = %q, want %q", prodURL, "https://my-app.deploify.cloud")
	}
	joinedProd := strings.Join(prodLabels, "\n")
	for _, want := range []string{
		"traefik.http.routers.deploify-svc-1.rule=Host(`my-app.deploify.cloud`)",
		"traefik.http.routers.deploify-svc-1.entrypoints=websecure",
		"traefik.http.routers.deploify-svc-1.tls.certresolver=myresolver",
		"traefik.http.services.deploify-svc-1.loadbalancer.server.port=3000",
	} {
		if !strings.Contains(joinedProd, want) {
			t.Fatalf("prod labels missing %q:\n%s", want, joinedProd)
		}
	}
	if strings.Contains(joinedProd, ".localhost") {
		t.Fatalf("prod labels must not include .localhost:\n%s", joinedProd)
	}
}


