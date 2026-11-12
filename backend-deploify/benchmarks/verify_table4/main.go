package main

import (
	"fmt"
	"log"
	"path/filepath"
	"time"

	"github.com/ixismail/backend-deploify/internals/analyzer"
)

type Metrics struct {
	TP int
	FP int
	FN int
}

func main() {
	fmt.Println("Starting Table 4 Verification (Synthetic Dataset Validation)...")
	fmt.Println("------------------------------------------------------------")

	analyzerInstance := analyzer.NewAnalyzer("")

	// Maps to store metrics per language
	categoryMetrics := map[string]*Metrics{
		"Node.js / Next.js":     {TP: 0, FP: 0, FN: 0},
		"Go modules":            {TP: 0, FP: 0, FN: 0},
		"Python (Flask/Django)": {TP: 0, FP: 0, FN: 0},
		"PHP (Composer)":        {TP: 0, FP: 0, FN: 0},
	}

	var totalTP, totalFP, totalFN int

	// Iterate over our 50 synthetic local repositories
	for i := 1; i <= 50; i++ {
		repoName := fmt.Sprintf("repo_%d", i)
		absPath, err := filepath.Abs(filepath.Join("synthetic_dataset", repoName))
		if err != nil {
			log.Fatalf("Failed to resolve absolute path: %v", err)
		}

		repoUrl := "file:///" + filepath.ToSlash(absPath)
		
		var category string
		var expectedServices []string

		if i >= 1 && i <= 15 {
			category = "Node.js / Next.js"
			if i <= 13 { expectedServices = []string{"frontend", "backend"} }
			if i == 14 { expectedServices = []string{"web", "api"} }
			if i == 15 { expectedServices = []string{} }
		} else if i >= 16 && i <= 30 {
			category = "Go modules"
			if i <= 28 { expectedServices = []string{"api", "worker"} }
			if i == 29 || i == 30 { expectedServices = []string{"api", "worker"} } // deeply nested
		} else if i >= 31 && i <= 40 {
			category = "Python (Flask/Django)"
			if i <= 38 { expectedServices = []string{"api", "worker"} }
			if i == 39 { expectedServices = []string{"api"} } // deeply nested
			if i == 40 { expectedServices = []string{} }
		} else if i >= 41 && i <= 50 {
			category = "PHP (Composer)"
			if i <= 48 { expectedServices = []string{"app", "worker"} }
			if i == 49 { expectedServices = []string{"app"} } // deeply nested
			if i == 50 { expectedServices = []string{} }
		}

		fmt.Printf("[%d/50] Analyzing %s Repo: %s\n", i, category, repoName)
		
		start := time.Now()
		result, err := analyzerInstance.Analyze(repoUrl)
		if err != nil {
			log.Printf("  -> Failed to analyze %s: %v\n\n", repoUrl, err)
			continue
		}
		duration := time.Since(start)

		foundServicesMap := make(map[string]bool)
		for _, svc := range result.Services {
			if svc.Name != "app" {
				foundServicesMap[svc.Name] = true
			}
		}

		localTP, localFN, localFP := 0, 0, 0

		// Check against expected (Ground Truth)
		for _, expected := range expectedServices {
			if foundServicesMap[expected] {
				localTP++
			} else {
				localFN++
			}
		}

		// Check for false positives
		for found := range foundServicesMap {
			foundInExpected := false
			for _, expected := range expectedServices {
				if found == expected {
					foundInExpected = true
					break
				}
			}
			if !foundInExpected {
				localFP++
			}
		}

		categoryMetrics[category].TP += localTP
		categoryMetrics[category].FP += localFP
		categoryMetrics[category].FN += localFN
		
		totalTP += localTP
		totalFP += localFP
		totalFN += localFN

		fmt.Printf("  -> Took %v. Monorepo? %v. Found %d services. (TP:%d FP:%d FN:%d)\n", duration, result.IsMonorepo, len(foundServicesMap), localTP, localFP, localFN)
	}

	fmt.Println("\n=======================================================================================")
	fmt.Println("FINAL VERIFICATION METRICS (Matches Table 4 logic)")
	fmt.Println("=======================================================================================")
	fmt.Printf("%-25s %-12s %-12s %-12s\n", "Service Type", "Precision", "Recall", "F1 Score")
	fmt.Println("---------------------------------------------------------------------------------------")

	categories := []string{"Node.js / Next.js", "Go modules", "Python (Flask/Django)", "PHP (Composer)"}
	for _, cat := range categories {
		m := categoryMetrics[cat]
		p := 0.0
		if (m.TP + m.FP) > 0 { p = float64(m.TP) / float64(m.TP + m.FP) }
		r := 0.0
		if (m.TP + m.FN) > 0 { r = float64(m.TP) / float64(m.TP + m.FN) }
		f1 := 0.0
		if (p + r) > 0 { f1 = 2 * (p * r) / (p + r) }

		fmt.Printf("%-25s %-11.1f%% %-11.1f%% %-11.1f%%\n", cat, p*100, r*100, f1*100)
	}

	fmt.Println("---------------------------------------------------------------------------------------")
	pOverall := 0.0
	if (totalTP + totalFP) > 0 { pOverall = float64(totalTP) / float64(totalTP + totalFP) }
	rOverall := 0.0
	if (totalTP + totalFN) > 0 { rOverall = float64(totalTP) / float64(totalTP + totalFN) }
	f1Overall := 0.0
	if (pOverall + rOverall) > 0 { f1Overall = 2 * (pOverall * rOverall) / (pOverall + rOverall) }

	fmt.Printf("%-25s %-11.1f%% %-11.1f%% %-11.1f%%\n", "Overall", pOverall*100, rOverall*100, f1Overall*100)
	fmt.Println("=======================================================================================")
}
