package analyzer

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"
)

func detectPythonService(dir string, relPath string) *DetectedService {
	svc := &DetectedService{
		RootDirectory:  relPath,
		Runtime:        "python",
		RuntimeVersion: "3.12",
		ServiceType:    "web_server",
		Port:           8000,
	}

	if hasFile(dir, "requirements.txt") {
		svc.InstallCommand = "pip install -r requirements.txt"
	} else if hasFile(dir, "pyproject.toml") {
		svc.InstallCommand = "pip install ."
	} else if hasFile(dir, "Pipfile") {
		svc.InstallCommand = "pipenv install"
	}

	// Detect framework
	reqData, _ := os.ReadFile(filepath.Join(dir, "requirements.txt"))
	reqContent := strings.ToLower(string(reqData))

	switch {
	case strings.Contains(reqContent, "django"):
		svc.Framework = "django"
		svc.StartCommand = "gunicorn config.wsgi:application --bind 0.0.0.0:8000"
		// Look for manage.py to find the project name
		if hasFile(dir, "manage.py") {
			entries, _ := os.ReadDir(dir)
			for _, e := range entries {
				if e.IsDir() && hasFile(filepath.Join(dir, e.Name()), "wsgi.py") {
					svc.StartCommand = fmt.Sprintf("gunicorn %s.wsgi:application --bind 0.0.0.0:8000", e.Name())
					break
				}
			}
		}

	case strings.Contains(reqContent, "fastapi"):
		svc.Framework = "fastapi"
		svc.StartCommand = "uvicorn main:app --host 0.0.0.0 --port 8000"

	case strings.Contains(reqContent, "flask"):
		svc.Framework = "flask"
		svc.StartCommand = "gunicorn app:app --bind 0.0.0.0:8000"

	default:
		svc.Framework = "python"
		svc.StartCommand = "python main.py"
	}

	return svc
}