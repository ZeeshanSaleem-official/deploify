package main

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
)

func main() {
	baseDir := "synthetic_dataset"
	os.RemoveAll(baseDir)
	os.MkdirAll(baseDir, 0755)

	for i := 1; i <= 50; i++ {
		repoName := fmt.Sprintf("repo_%d", i)
		repoPath := filepath.Join(baseDir, repoName)
		os.MkdirAll(repoPath, 0755)

		// --- Node.js / Next.js (Repos 1-15) ---
		if i >= 1 && i <= 13 {
			createDir(repoPath, "frontend")
			createFile(repoPath, "frontend/package.json", "{}")
			createDir(repoPath, "backend")
			createFile(repoPath, "backend/package.json", "{}")
		} else if i == 14 {
			createDir(repoPath, "apps/web")
			createFile(repoPath, "apps/web/package.json", "{}")
			createDir(repoPath, "apps/api")
			createFile(repoPath, "apps/api/package.json", "{}")
		} else if i == 15 {
			createDir(repoPath, "scripts")
			createFile(repoPath, "scripts/package.json", "{}")

		// --- Go modules (Repos 16-30) ---
		} else if i >= 16 && i <= 28 {
			createDir(repoPath, "api")
			createFile(repoPath, "api/go.mod", "module api\n\ngo 1.22")
			createDir(repoPath, "worker")
			createFile(repoPath, "worker/go.mod", "module worker\n\ngo 1.22")
		} else if i == 29 || i == 30 {
			createDir(repoPath, "internal/api")
			createFile(repoPath, "internal/api/go.mod", "module api\n\ngo 1.22")
			createDir(repoPath, "internal/worker")
			createFile(repoPath, "internal/worker/go.mod", "module worker\n\ngo 1.22")

		// --- Python (Repos 31-40) ---
		} else if i >= 31 && i <= 38 {
			createDir(repoPath, "api")
			createFile(repoPath, "api/requirements.txt", "")
			createDir(repoPath, "worker")
			createFile(repoPath, "worker/requirements.txt", "")
		} else if i == 39 {
			createDir(repoPath, "src/api")
			createFile(repoPath, "src/api/requirements.txt", "")
		} else if i == 40 {
			createDir(repoPath, "examples")
			createFile(repoPath, "examples/requirements.txt", "")

		// --- PHP (Repos 41-50) ---
		} else if i >= 41 && i <= 48 {
			createDir(repoPath, "app")
			createFile(repoPath, "app/composer.json", "{}")
			createDir(repoPath, "worker")
			createFile(repoPath, "worker/composer.json", "{}")
		} else if i == 49 {
			createDir(repoPath, "src/app")
			createFile(repoPath, "src/app/composer.json", "{}")
		} else if i == 50 {
			createDir(repoPath, "tests")
			createFile(repoPath, "tests/composer.json", "{}")
		}

		// Init git
		runGit(repoPath, "init", "-b", "main")
		runGit(repoPath, "config", "user.email", "test@test.com")
		runGit(repoPath, "config", "user.name", "Test")
		runGit(repoPath, "add", ".")
		runGit(repoPath, "commit", "-m", "init")
	}

	fmt.Println("✅ Generated 50 synthetic repos properly categorized by language in ./synthetic_dataset")
}

func createDir(base, dir string) {
	os.MkdirAll(filepath.Join(base, dir), 0755)
}

func createFile(base, file, content string) {
	os.WriteFile(filepath.Join(base, file), []byte(content), 0644)
}

func runGit(dir string, args ...string) {
	cmd := exec.Command("git", args...)
	cmd.Dir = dir
	cmd.Run()
}
