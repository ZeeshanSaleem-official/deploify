package analyzer

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"

	"github.com/google/uuid"
)

// Analyzer handles cloning a git repo and detecting its project structure.
type Analyzer struct {
	workDir string // Base directory where repos are cloned for analysis
}

// NewAnalyzer creates a new Analyzer with the given work directory.
func NewAnalyzer(workDir string) *Analyzer {
	if workDir == "" { workDir = os.TempDir() }
	return &Analyzer{workDir: workDir}
}

// Analyze clones the repo sparsely, inspects its structure, and returns the analysis.
// The cloned directory is automatically cleaned up after analysis.
func (a *Analyzer) Analyze(repoUrl string) (*AnalysisResult, error) {
	// Create a unique temp directory for this analysis
	cloneDir := filepath.Join(a.workDir, "deploify-analyze-"+uuid.New().String())

	// Clone sparsely without checking out files
	cmd := exec.Command("git", "clone", "--depth", "1", "--filter=blob:none", "--sparse", repoUrl, cloneDir)
	cmd.Env = append(os.Environ(), "GIT_TERMINAL_PROMPT=0")
	if output, err := cmd.CombinedOutput(); err != nil {
		os.RemoveAll(cloneDir)
		return nil, fmt.Errorf("failed to clone repository: %s - %w", string(output), err)
	}

	// Set sparse checkout to ONLY fetch our target analysis files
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
	
	// Automatically clean up the cloned directory after analysis is done
	defer os.RemoveAll(cloneDir)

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

	return result, nil
}
