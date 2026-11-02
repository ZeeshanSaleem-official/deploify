package analyzer

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"

	"github.com/google/uuid"
)

type Analyzer struct {
	workDir string
}

func NewAnalyzer(workDir string) *Analyzer {
	if workDir == "" { workDir = os.TempDir() }
	return &Analyzer{workDir: workDir}
}

func (a *Analyzer) Analyze(repoUrl string) (*AnalysisResult, error) {
	cloneDir := filepath.Join(a.workDir, "deploify-analyze-"+uuid.New().String())

	cmd := exec.Command("git", "clone", "--depth", "1", "--filter=blob:none", "--sparse", repoUrl, cloneDir)
	cmd.Env = append(os.Environ(), "GIT_TERMINAL_PROMPT=0")
	if output, err := cmd.CombinedOutput(); err != nil {
		os.RemoveAll(cloneDir)
		return nil, fmt.Errorf("failed to clone repository: %s - %w", string(output), err)
	}

	sparsePatterns := []string{
		"Dockerfile", "package.json", "requirements.txt", "pyproject.toml", "Pipfile", "go.mod", "composer.json", "Gemfile",
		"yarn.lock", "pnpm-lock.yaml", "bun.lockb", "bun.lock",
		"*/Dockerfile", "*/package.json", "*/requirements.txt", "*/pyproject.toml", "*/Pipfile", "*/go.mod", "*/composer.json", "*/Gemfile",
		"*/yarn.lock", "*/pnpm-lock.yaml", "*/bun.lockb", "*/bun.lock",
	}
	sparseArgs := append([]string{"sparse-checkout", "set", "--no-cone"}, sparsePatterns...)
	cmdSparse := exec.Command("git", sparseArgs...)
	cmdSparse.Dir = cloneDir
	cmdSparse.Env = append(os.Environ(), "GIT_TERMINAL_PROMPT=0")
	cmdSparse.Run()

	// Checkout HEAD to only download the blobs for those specific files
	cmdCheckout := exec.Command("git", "checkout")
	cmdCheckout.Dir = cloneDir
	cmdCheckout.Env = append(os.Environ(), "GIT_TERMINAL_PROMPT=0")
	cmdCheckout.Run()
	
	defer os.RemoveAll(cloneDir)

	branch := detectBranch(cloneDir)

	repoName := extractRepoName(repoUrl)

	services := detectServices(cloneDir)

	isMonorepo := len(services) > 1

	result := &AnalysisResult{
		IsMonorepo: isMonorepo,
		Services:   services,
		RepoName:   repoName,
		GitBranch:  branch,
	}

	return result, nil
}
