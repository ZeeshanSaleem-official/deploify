package analyzer

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"
)

func detectGoService(dir string, relPath string) *DetectedService {
	svc := &DetectedService{
		RootDirectory:  relPath,
		Runtime:        "go",
		RuntimeVersion: "1.22",
		ServiceType:    "web_server",
		Framework:      "go",
		BuildCommand:   "go build -o app .",
		StartCommand:   "./app",
		Port:           8080,
	}

	// Check for cmd directory (common Go project structure)
	if hasDir(dir, "cmd") {
		entries, err := os.ReadDir(filepath.Join(dir, "cmd"))
		if err == nil && len(entries) > 0 {
			for _, e := range entries {
				if e.IsDir() {
					svc.BuildCommand = fmt.Sprintf("go build -o app ./cmd/%s", e.Name())
					break
				}
			}
		}
	}

	// Detect Go version from go.mod
	data, err := os.ReadFile(filepath.Join(dir, "go.mod"))
	if err == nil {
		lines := strings.Split(string(data), "\n")
		for _, line := range lines {
			line = strings.TrimSpace(line)
			if strings.HasPrefix(line, "go ") {
				version := strings.TrimPrefix(line, "go ")
				version = strings.TrimSpace(version)
				// Take major.minor only (e.g., "1.22" from "1.22.4")
				parts := strings.Split(version, ".")
				if len(parts) >= 2 {
					svc.RuntimeVersion = parts[0] + "." + parts[1]
				}
				break
			}
		}
	}

	return svc
}