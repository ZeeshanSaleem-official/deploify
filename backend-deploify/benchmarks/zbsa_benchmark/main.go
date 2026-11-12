package main

import (
    "fmt"
    "log"
    "os"
    "time"

    "github.com/ixismail/backend-deploify/internals/analyzer"
)

func main() {
    if len(os.Args) < 2 {
        fmt.Println("Usage: go run zbsa_benchmark.go <repository_url>")
        os.Exit(1)
    }

    repoUrl := os.Args[1]
    fmt.Printf("Analyzing using Deploify ZBSA: %s\n", repoUrl)
    fmt.Println("------------------------------------------------------------")

    analyzerInstance := analyzer.NewAnalyzer("")

    start := time.Now()
    result, err := analyzerInstance.Analyze(repoUrl)
    duration := time.Since(start)

    if err != nil {
        log.Fatalf("Analysis failed: %v", err)
    }

    fmt.Printf("ZBSA Time Taken: %.3f seconds\n", duration.Seconds())
    fmt.Println("------------------------------------------------------------")
    fmt.Printf("Monorepo detected: %v\n", result.IsMonorepo)
    fmt.Printf("Services detected: %d\n", len(result.Services))
}
