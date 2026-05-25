package analyzer

import (
	"encoding/json"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"strings"

	"github.com/google/uuid"
)

// Analyzer handles cloning a git repo and detecting its project structure.
type Analyzer struct {
	workDir string // Base directory where repos are cloned for analysis
}

// NewAnalyzer creates a new Analyzer with the given work directory.
func NewAnalyzer(workDir string) *Analyzer {
	if workDir == "" {
		workDir = os.TempDir()
	}
	return &Analyzer{workDir: workDir}
}

// Analyze clones the repo, inspects its structure, and returns the analysis.
// The cloned directory is cleaned up after analysis.
func (a *Analyzer) Analyze(repoUrl string) (*AnalysisResult, string, error) {
	// Create a unique temp directory for this analysis
	cloneDir := filepath.Join(a.workDir, "deploify-analyze-"+uuid.New().String())

	// Clone the repository (shallow clone for speed)
	cmd := exec.Command("git", "clone", "--depth", "1", repoUrl, cloneDir)
	cmd.Env = append(os.Environ(), "GIT_TERMINAL_PROMPT=0")
	output, err := cmd.CombinedOutput()
	if err != nil {
		// Clean up on failure
		os.RemoveAll(cloneDir)
		return nil, "", fmt.Errorf("failed to clone repository: %s - %w", string(output), err)
	}

	// Detect the default branch
	branch := detectBranch(cloneDir)

	// Extract repo name from URL
	repoName := extractRepoName(repoUrl)

	// Detect services
	services := detectServices(cloneDir)

	isMonorepo := len(services) > 1

	result := &AnalysisResult{
		IsMonorepo: isMonorepo,
		Services:   services,
		RepoName:   repoName,
		GitBranch:  branch,
	}

	// Don't clean up — we keep the clone dir for the actual deployment
	return result, cloneDir, nil
}

// CleanupCloneDir removes the cloned repo directory.
func CleanupCloneDir(cloneDir string) {
	if cloneDir != "" {
		os.RemoveAll(cloneDir)
	}
}

// detectBranch reads the current branch name from the cloned repo.
func detectBranch(repoDir string) string {
	cmd := exec.Command("git", "-C", repoDir, "rev-parse", "--abbrev-ref", "HEAD")
	output, err := cmd.Output()
	if err != nil {
		return "main"
	}
	branch := strings.TrimSpace(string(output))
	if branch == "" {
		return "main"
	}
	return branch
}

// extractRepoName extracts a clean project name from a git URL.
// "https://github.com/user/my-app.git" → "my-app"
func extractRepoName(repoUrl string) string {
	// Remove trailing .git
	repoUrl = strings.TrimSuffix(repoUrl, ".git")
	// Remove trailing slash
	repoUrl = strings.TrimSuffix(repoUrl, "/")
	// Get the last segment
	parts := strings.Split(repoUrl, "/")
	if len(parts) > 0 {
		return parts[len(parts)-1]
	}
	return "project"
}

// detectServices walks the repo and identifies deployable services.
// Priority: Dockerfile > framework-specific detection.
func detectServices(repoDir string) []DetectedService {
	var services []DetectedService

	// 1. Check if root has a Dockerfile (highest priority for root)
	if hasFile(repoDir, "Dockerfile") {
		svc := detectDockerService(repoDir, "./")
		svc.Name = "app"
		services = append(services, svc)
		// If root has Dockerfile, we still check subdirectories for monorepo
	}

	// 2. Check root for language-specific files (only if no root Dockerfile)
	if len(services) == 0 {
		if svc := detectAtPath(repoDir, "./"); svc != nil {
			svc.Name = "app"
			services = append(services, *svc)
		}
	}

	// 3. Check first-level subdirectories for monorepo services
	entries, err := os.ReadDir(repoDir)
	if err != nil {
		if len(services) == 0 {
			return []DetectedService{defaultService()}
		}
		return services
	}

	for _, entry := range entries {
		if !entry.IsDir() {
			continue
		}
		name := entry.Name()
		// Skip hidden/meta directories
		if strings.HasPrefix(name, ".") || name == "node_modules" || name == "vendor" || name == "__pycache__" {
			continue
		}

		subDir := filepath.Join(repoDir, name)
		relPath := "./" + name

		// Check for Dockerfile in subdir (highest priority)
		if hasFile(subDir, "Dockerfile") {
			svc := detectDockerService(subDir, relPath)
			svc.Name = name
			services = append(services, svc)
			continue
		}

		// Check for language-specific files in subdir
		if svc := detectAtPath(subDir, relPath); svc != nil {
			svc.Name = name
			services = append(services, *svc)
		}
	}

	// If we found sub-services but also had a root service, and the root
	// service was generic (not Docker), remove it to avoid duplication
	if len(services) > 1 {
		var filtered []DetectedService
		for _, s := range services {
			if s.RootDirectory == "./" && !s.HasDockerfile && len(services) > 1 {
				// Skip the generic root service if sub-services were found
				continue
			}
			filtered = append(filtered, s)
		}
		if len(filtered) > 0 {
			services = filtered
		}
	}

	if len(services) == 0 {
		return []DetectedService{defaultService()}
	}

	return services
}

// detectAtPath checks a specific directory for known project files and returns a DetectedService.
func detectAtPath(dir string, relPath string) *DetectedService {
	// Check for package.json (Node.js ecosystem)
	if hasFile(dir, "package.json") {
		return detectNodeService(dir, relPath)
	}

	// Check for go.mod (Go)
	if hasFile(dir, "go.mod") {
		return detectGoService(dir, relPath)
	}

	// Check for Python indicators
	if hasFile(dir, "requirements.txt") || hasFile(dir, "pyproject.toml") || hasFile(dir, "Pipfile") {
		return detectPythonService(dir, relPath)
	}

	return nil
}

// ──────────────────────────────────────────────────────────────────────────────
// Node.js detection
// ──────────────────────────────────────────────────────────────────────────────

type packageJSON struct {
	Name         string            `json:"name"`
	Scripts      map[string]string `json:"scripts"`
	Dependencies map[string]string `json:"dependencies"`
	DevDeps      map[string]string `json:"devDependencies"`
}

func detectNodeService(dir string, relPath string) *DetectedService {
	svc := &DetectedService{
		RootDirectory:  relPath,
		Runtime:        "node",
		RuntimeVersion: "20",
		InstallCommand: "npm install",
		Port:           3000,
	}

	pkg := readPackageJSON(dir)
	if pkg == nil {
		svc.Framework = "node"
		svc.ServiceType = "web_server"
		svc.StartCommand = "node index.js"
		return svc
	}

	allDeps := mergeMaps(pkg.Dependencies, pkg.DevDeps)

	// Detect framework from dependencies
	switch {
	case allDeps["next"] != "":
		svc.Framework = "nextjs"
		svc.ServiceType = "web_server"
		svc.BuildCommand = "npm run build"
		svc.StartCommand = "npm start"
		svc.Port = 3000

	case allDeps["vite"] != "" && (allDeps["react"] != "" || allDeps["vue"] != "" || allDeps["svelte"] != ""):
		svc.Framework = "vite"
		svc.ServiceType = "static_site"
		svc.BuildCommand = "npm run build"
		svc.OutputDirectory = "dist"

	case allDeps["react-scripts"] != "":
		svc.Framework = "cra"
		svc.ServiceType = "static_site"
		svc.BuildCommand = "npm run build"
		svc.OutputDirectory = "build"

	case allDeps["express"] != "" || allDeps["fastify"] != "" || allDeps["koa"] != "" || allDeps["hono"] != "":
		svc.Framework = "express"
		svc.ServiceType = "web_server"
		if startScript, ok := pkg.Scripts["start"]; ok {
			svc.StartCommand = startScript
		} else {
			svc.StartCommand = "node index.js"
		}
		if _, ok := pkg.Scripts["build"]; ok {
			svc.BuildCommand = "npm run build"
		}

	default:
		// Generic Node.js project
		if _, ok := pkg.Scripts["build"]; ok {
			svc.BuildCommand = "npm run build"
		}
		if _, ok := pkg.Scripts["start"]; ok {
			svc.Framework = "node"
			svc.ServiceType = "web_server"
			svc.StartCommand = "npm start"
		} else {
			svc.Framework = "node"
			svc.ServiceType = "static_site"
			svc.OutputDirectory = "dist"
		}
	}

	// Detect package manager
	if hasFile(dir, "yarn.lock") {
		svc.InstallCommand = "yarn install"
		if svc.BuildCommand == "npm run build" {
			svc.BuildCommand = "yarn build"
		}
		if svc.StartCommand == "npm start" {
			svc.StartCommand = "yarn start"
		}
	} else if hasFile(dir, "pnpm-lock.yaml") {
		svc.InstallCommand = "pnpm install"
		if svc.BuildCommand == "npm run build" {
			svc.BuildCommand = "pnpm run build"
		}
		if svc.StartCommand == "npm start" {
			svc.StartCommand = "pnpm start"
		}
	} else if hasFile(dir, "bun.lockb") || hasFile(dir, "bun.lock") {
		svc.InstallCommand = "bun install"
		if svc.BuildCommand == "npm run build" {
			svc.BuildCommand = "bun run build"
		}
		if svc.StartCommand == "npm start" {
			svc.StartCommand = "bun start"
		}
	}

	return svc
}

func readPackageJSON(dir string) *packageJSON {
	data, err := os.ReadFile(filepath.Join(dir, "package.json"))
	if err != nil {
		return nil
	}
	var pkg packageJSON
	if err := json.Unmarshal(data, &pkg); err != nil {
		return nil
	}
	return &pkg
}

// ──────────────────────────────────────────────────────────────────────────────
// Go detection
// ──────────────────────────────────────────────────────────────────────────────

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

// ──────────────────────────────────────────────────────────────────────────────
// Python detection
// ──────────────────────────────────────────────────────────────────────────────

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

// ──────────────────────────────────────────────────────────────────────────────
// Docker detection
// ──────────────────────────────────────────────────────────────────────────────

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

// ──────────────────────────────────────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────────────────────────────────────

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
		Name:           "app",
		RootDirectory:  "./",
		ServiceType:    "static_site",
		Framework:      "unknown",
		Runtime:        "node",
		RuntimeVersion: "20",
		InstallCommand: "npm install",
		BuildCommand:   "npm run build",
		OutputDirectory: "dist",
		Port:           3000,
	}
}
