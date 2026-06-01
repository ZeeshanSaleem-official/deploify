package analyzer

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"
)

func detectDockerService(dir string, relPath string) DetectedService {
	svc := DetectedService{
		RootDirectory: relPath,
		Runtime:       "docker",
		ServiceType:   "web_server",
		Framework:     "docker",
		HasDockerfile: true,
		Port:          3000,
	}

	// Try to detect EXPOSE port from Dockerfile
	data, err := os.ReadFile(filepath.Join(dir, "Dockerfile"))
	if err == nil {
		lines := strings.Split(string(data), "\n")
		for _, line := range lines {
			line = strings.TrimSpace(line)
			if strings.HasPrefix(strings.ToUpper(line), "EXPOSE") {
				parts := strings.Fields(line)
				if len(parts) >= 2 {
					portStr := strings.Split(parts[1], "/")[0] // Handle "3000/tcp"
					var port int
					fmt.Sscanf(portStr, "%d", &port)
					if port > 0 {
						svc.Port = port
					}
				}
				break
			}
		}
	}

	return svc
}
