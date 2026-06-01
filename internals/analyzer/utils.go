package analyzer

import (
	"os"
	"os/exec"
	"path/filepath"
	"strings"
)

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

	// Check for PHP/Laravel
	if hasFile(dir, "composer.json") {
		return detectPHPService(dir, relPath)
	}

	// Check for Ruby/Rails
	if hasFile(dir, "Gemfile") {
		return detectRubyService(dir, relPath)
	}

	return nil
}