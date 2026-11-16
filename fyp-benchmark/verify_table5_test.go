package main

import (
	"math"
	"path/filepath"
	"strings"
	"testing"
)

func TestRenderNginxConfig_DeterministicOrder(t *testing.T) {
	conf := renderNginxConfig(map[string]string{
		"/svc-10": "172.18.0.10",
		"/svc-2":  "172.18.0.2",
		"/empty":  "",
	})

	idx10 := strings.Index(conf, "location /svc-10")
	idx2 := strings.Index(conf, "location /svc-2")
	if idx10 < 0 || idx2 < 0 || idx10 > idx2 {
		t.Fatalf("expected deterministic lexicographical ordering in config:\n%s", conf)
	}
	if strings.Contains(conf, "/empty") {
		t.Fatalf("expected empty target IP to be skipped:\n%s", conf)
	}
}

func TestComputeStats_PercentilesAndFailures(t *testing.T) {
	// Include one zero (failed container start) and one timeout (>= 45s)
	latencies := []float64{0.10, 0.20, 0.30, 0.40, 0.50, 0, 45.0}
	stats := computeStats(latencies, 7)

	if stats.Succeeded != 5 || stats.Failed != 2 || stats.Total != 7 {
		t.Fatalf("unexpected counts: %+v", stats)
	}
	if math.Abs(stats.Mean-0.30) > 1e-9 {
		t.Fatalf("expected mean=0.30, got %v", stats.Mean)
	}
	if math.Abs(stats.Median-0.30) > 1e-9 {
		t.Fatalf("expected median=0.30, got %v", stats.Median)
	}
	if math.Abs(stats.P95-0.50) > 1e-9 || math.Abs(stats.P99-0.50) > 1e-9 {
		t.Fatalf("expected p95/p99=0.50, got p95=%v p99=%v", stats.P95, stats.P99)
	}
}

func TestWriteRoutingCSV(t *testing.T) {
	out := filepath.Join(t.TempDir(), "routing.csv")
	phases := []phaseConfig{
		{
			Name:  "Event-Driven Traefik (Deploify)",
			Trial: 1,
			Stats: LatencyStats{Total: 100, Succeeded: 100, Mean: 0.25, StdDev: 0.05, Median: 0.24, P95: 0.33, P99: 0.38},
		},
	}
	if err := writeRoutingCSV(out, phases); err != nil {
		t.Fatalf("writeRoutingCSV error: %v", err)
	}
}

