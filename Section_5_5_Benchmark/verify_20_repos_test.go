package main

import (
	"math"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestBuildRepoSpecs_Coverage(t *testing.T) {
	specs := buildRepoSpecs(20)
	if len(specs) != 20 {
		t.Fatalf("expected 20 specs, got %d", len(specs))
	}

	var staticBuild, staticDist, nodeWeb, goWeb int
	for _, s := range specs {
		switch s.Stack {
		case stackReactStatic:
			staticBuild++
			if s.OutDir != "build" || s.Port != 80 {
				t.Fatalf("unexpected react static spec: %+v", s)
			}
		case stackViteDist:
			staticDist++
			if s.OutDir != "dist" || s.Port != 80 {
				t.Fatalf("unexpected vite dist spec: %+v", s)
			}
		case stackNodeExpress:
			nodeWeb++
			if s.Port != 3000 {
				t.Fatalf("unexpected node express spec: %+v", s)
			}
		case stackGoAlpine:
			goWeb++
			if s.Port != 8080 {
				t.Fatalf("unexpected go alpine spec: %+v", s)
			}
		default:
			t.Fatalf("unknown stack %q", s.Stack)
		}
	}

	if staticBuild != 5 || staticDist != 5 || nodeWeb != 5 || goWeb != 5 {
		t.Fatalf("unexpected stack counts: build=%d dist=%d node=%d go=%d", staticBuild, staticDist, nodeWeb, goWeb)
	}
}

func TestGenerateRepoFiles_StaticAndPolyglotDockerfiles(t *testing.T) {
	tmp := t.TempDir()

	// Test Vite/Dist static site mirrors backend deployer /deploify_out copy
	viteDir := filepath.Join(tmp, "vite")
	if err := os.MkdirAll(viteDir, 0755); err != nil {
		t.Fatal(err)
	}
	if err := generateRepoFiles(viteDir, RepoSpec{ID: 6, Category: categoryStaticSite, Stack: stackViteDist, OutDir: "dist", Port: 80}); err != nil {
		t.Fatalf("generateRepoFiles(vite) error: %v", err)
	}
	viteDockerfile, err := os.ReadFile(filepath.Join(viteDir, "Dockerfile.deploify"))
	if err != nil {
		t.Fatal(err)
	}
	s := string(viteDockerfile)
	for _, want := range []string{"FROM node:20-alpine AS builder", npmRetryCmd, `if [ -d "dist" ]; then cp -r "dist" /deploify_out`, "; else exit 1; fi)", "FROM nginx:alpine", `COPY --from=builder /deploify_out /usr/share/nginx/html`} {
		if !strings.Contains(s, want) {
			t.Fatalf("vite Dockerfile.deploify missing %q\n%s", want, s)
		}
	}
	if _, err := os.Stat(filepath.Join(viteDir, ".npmrc")); err != nil {
		t.Fatalf("expected generated .npmrc: %v", err)
	}

	// Test Go Alpine multi-stage Dockerfile matches backend deployer generateGoDockerfile
	goDir := filepath.Join(tmp, "goapp")
	if err := os.MkdirAll(goDir, 0755); err != nil {
		t.Fatal(err)
	}
	if err := generateRepoFiles(goDir, RepoSpec{ID: 16, Category: categoryWebServer, Stack: stackGoAlpine, Port: 8080}); err != nil {
		t.Fatalf("generateRepoFiles(go) error: %v", err)
	}
	goDockerfile, err := os.ReadFile(filepath.Join(goDir, "Dockerfile.deploify"))
	if err != nil {
		t.Fatal(err)
	}
	gs := string(goDockerfile)
	for _, want := range []string{"FROM golang:1.22-alpine AS builder", "CGO_ENABLED=0 GOOS=linux", `-ldflags="-s -w"`, "FROM alpine:3.19", "ca-certificates"} {
		if !strings.Contains(gs, want) {
			t.Fatalf("go Dockerfile.deploify missing %q\n%s", want, gs)
		}
	}
	if _, err := os.Stat(filepath.Join(goDir, "go.mod")); err != nil {
		t.Fatalf("expected generated go.mod: %v", err)
	}
}

func TestMeanAndSD_AndSummaryCSV(t *testing.T) {
	mean, sd := meanAndSD([]float64{10, 12, 14})
	if math.Abs(mean-12.0) > 1e-9 || math.Abs(sd-2.0) > 1e-9 {
		t.Fatalf("expected mean=12 sd=2, got mean=%v sd=%v", mean, sd)
	}

	results := []TrialResult{
		{
			Repo:     RepoSpec{ID: 1, Category: categoryStaticSite, Stack: stackReactStatic},
			Trial:    1,
			Naive:    EngineMeasurement{SizeMB: 240, TimeSec: 5, Passed: true},
			Nixpacks: EngineMeasurement{Skipped: true},
			Deploify: EngineMeasurement{SizeMB: 16, TimeSec: 3, Passed: true},
		},
		{
			Repo:     RepoSpec{ID: 16, Category: categoryWebServer, Stack: stackGoAlpine},
			Trial:    1,
			Naive:    EngineMeasurement{SizeMB: 850, TimeSec: 7, Passed: true},
			Nixpacks: EngineMeasurement{SizeMB: 140, TimeSec: 6, Passed: true},
			Deploify: EngineMeasurement{SizeMB: 14, TimeSec: 4, Passed: true},
		},
	}

	groups := summarizeByCategory(results)
	if groups[categoryStaticSite].DeploifyPass != 1 || groups[stackGoAlpine].NixpacksPass != 1 {
		t.Fatalf("unexpected group counts: %+v", groups)
	}

	csvPath := filepath.Join(t.TempDir(), "out.csv")
	if err := writeBenchmarkCSV(csvPath, results); err != nil {
		t.Fatalf("writeBenchmarkCSV failed: %v", err)
	}
	data, err := os.ReadFile(csvPath)
	if err != nil {
		t.Fatal(err)
	}
	content := string(data)
	if !strings.Contains(content, "skipped,skipped,skipped") || !strings.Contains(content, "140.00,6.00,true") {
		t.Fatalf("unexpected CSV content:\n%s", content)
	}
}

