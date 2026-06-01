package analyzer

import (
	"os"
	"path/filepath"
)

func hasFile(dir, name string) bool {
	info, err := os.Stat(filepath.Join(dir, name))
	return err == nil && !info.IsDir()
}

func hasDir(dir, name string) bool {
	info, err := os.Stat(filepath.Join(dir, name))
	return err == nil && info.IsDir()
}

func mergeMaps(a, b map[string]string) map[string]string {
	result := make(map[string]string)
	for k, v := range a {
		result[k] = v
	}
	for k, v := range b {
		result[k] = v
	}
	return result
}

func defaultService() DetectedService {
	return DetectedService{
		Name:            "app",
		RootDirectory:   "./",
		ServiceType:     "static_site",
		Framework:       "unknown",
		Runtime:         "node",
		RuntimeVersion:  "20",
		InstallCommand:  "npm install",
		BuildCommand:    "npm run build",
		OutputDirectory: "dist",
		Port:            3000,
	}
}