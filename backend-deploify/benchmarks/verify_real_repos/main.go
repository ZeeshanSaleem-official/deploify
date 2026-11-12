package main

import (
	"fmt"
	"log"
	"time"

	"github.com/ixismail/backend-deploify/internals/analyzer"
)

func main() {
	fmt.Println("Starting Real-World Generalizability Verification...")
	fmt.Println("Testing ZBSA against 5 Open-Source Enterprise Monorepos")
	fmt.Println("------------------------------------------------------------")

	analyzerInstance := analyzer.NewAnalyzer("")

	// Ground Truth Expected Services for each real-world repo
	type RepoTest struct {
		URL      string
		Expected []string
	}

	realRepos := []RepoTest{
		{"https://github.com/calcom/cal.com.git", []string{"web", "api", "console"}},
		{"https://github.com/supabase/supabase.git", []string{"studio", "www", "docs"}},
		{"https://github.com/hoppscotch/hoppscotch.git", []string{"hoppscotch-selfhost-web", "hoppscotch-backend"}},
		{"https://github.com/ixismail/backend-deploify.git", []string{"app"}},
		{"https://github.com/Infisical/infisical.git", []string{"backend", "backend-go", "docs", "e2e", "frontend", "upgrade-impact"}},
	}

	var totalTP, totalFP, totalFN int

	for i, repo := range realRepos {
		fmt.Printf("[%d/5] Analyzing Real Repo: %s\n", i+1, repo.URL)

		start := time.Now()
		result, err := analyzerInstance.Analyze(repo.URL)
		duration := time.Since(start)

		if err != nil {
			log.Printf("  -> Failed to analyze %s: %v\n\n", repo.URL, err)
			continue
		}

		foundServicesMap := make(map[string]bool)
		for _, svc := range result.Services {
			foundServicesMap[svc.Name] = true
		}

		localTP, localFN, localFP := 0, 0, 0

		// Check against expected (Ground Truth)
		for _, expected := range repo.Expected {
			if foundServicesMap[expected] {
				localTP++
			} else {
				localFN++
			}
		}

		// Check for false positives
		for found := range foundServicesMap {
			foundInExpected := false
			for _, expected := range repo.Expected {
				if found == expected {
					foundInExpected = true
					break
				}
			}
			if !foundInExpected {
				localFP++
			}
		}

		totalTP += localTP
		totalFP += localFP
		totalFN += localFN

		fmt.Printf("  -> Time Taken: %v\n", duration)
		fmt.Printf("  -> Services Found: %d. Expected: %d\n", len(result.Services), len(repo.Expected))
		fmt.Printf("  -> Metrics: TP:%d, FP:%d, FN:%d\n", localTP, localFP, localFN)
		for _, svc := range result.Services {
			fmt.Printf("      - Found: [%s] at %s\n", svc.Name, svc.RootDirectory)
		}
		fmt.Println("------------------------------------------------------------")
	}

	fmt.Println("\n=======================================================================================")
	fmt.Println("FINAL REAL-WORLD VERIFICATION METRICS")
	fmt.Println("=======================================================================================")
	fmt.Printf("%-25s %-12s %-12s %-12s\n", "Dataset Type", "Precision", "Recall", "F1 Score")
	fmt.Println("---------------------------------------------------------------------------------------")

	pOverall := 0.0
	if (totalTP + totalFP) > 0 { pOverall = float64(totalTP) / float64(totalTP + totalFP) }
	rOverall := 0.0
	if (totalTP + totalFN) > 0 { rOverall = float64(totalTP) / float64(totalTP + totalFN) }
	f1Overall := 0.0
	if (pOverall + rOverall) > 0 { f1Overall = 2 * (pOverall * rOverall) / (pOverall + rOverall) }

	fmt.Printf("%-25s %-11.1f%% %-11.1f%% %-11.1f%%\n", "5 Real-World Monorepos", pOverall*100, rOverall*100, f1Overall*100)
	fmt.Println("=======================================================================================")
}
