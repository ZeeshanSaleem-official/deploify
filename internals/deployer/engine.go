package deployer

import (
	"bufio"
	"context"
	"fmt"
	"io"
	"log"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"sync"
	"time"

	"github.com/ixismail/backend-deploify/internals/database/repository"
	"github.com/jackc/pgx/v5/pgtype"
)

// DeployConfig holds all the information needed to execute a deployment.
type DeployConfig struct {
	DeploymentID    string
	ServiceID       string
	CloneDir        string // Path to the already-cloned repo
	RootDirectory   string // Relative path within the repo (e.g., "./frontend")
	ServiceType     string // "static_site" or "web_server"
	InstallCommand  string
	BuildCommand    string
	StartCommand    string
	OutputDirectory string
	Port            int
	Runtime         string
	EnvVars         map[string]string // Decrypted env vars to inject
}

// Engine is the deployment engine. It runs deployments in background goroutines
// and manages per-deployment log streams.
type Engine struct {
	mu      sync.RWMutex
	streams map[string]*DeploymentStream // deploymentID -> stream
	repo    *repository.Queries
}

// NewEngine creates a new deployment engine.
func NewEngine(repo *repository.Queries) *Engine {
	return &Engine{
		streams: make(map[string]*DeploymentStream),
		repo:    repo,
	}
}

// GetStream returns the event stream for a deployment (or nil if not found).
func (e *Engine) GetStream(deploymentID string) *DeploymentStream {
	e.mu.RLock()
	defer e.mu.RUnlock()
	return e.streams[deploymentID]
}

// Deploy kicks off a deployment in a background goroutine. It does NOT block.
func (e *Engine) Deploy(cfg DeployConfig) {
	// Create a stream for this deployment
	stream := NewDeploymentStream()
	e.mu.Lock()
	e.streams[cfg.DeploymentID] = stream
	e.mu.Unlock()

	// Run the entire deployment pipeline in the background
	go func() {
		defer func() {
			// Keep the stream alive for 5 minutes after completion
			// so late-connecting clients can still see the final status
			time.AfterFunc(5*time.Minute, func() {
				e.mu.Lock()
				if s, ok := e.streams[cfg.DeploymentID]; ok {
					s.Close()
					delete(e.streams, cfg.DeploymentID)
				}
				e.mu.Unlock()
			})
		}()

		e.runPipeline(cfg, stream)
	}()
}

// runPipeline executes the full deployment pipeline: install → build → deploy.
func (e *Engine) runPipeline(cfg DeployConfig, stream *DeploymentStream) {
	ctx := context.Background()
	startTime := time.Now()

	var deploymentID pgtype.UUID
	deploymentID.Scan(cfg.DeploymentID)

	// Helper to update status in DB and notify stream
	updateStatus := func(status, msg string) {
		stream.Publish(SSEEvent{Type: "status", Data: StatusUpdate{
			DeploymentID: cfg.DeploymentID,
			Status:       status,
			Message:      msg,
		}})

		var pgStatus repository.DeploymentStatus
		pgStatus.Scan(status)

		e.repo.UpdateDeploymentStatus(ctx, repository.UpdateDeploymentStatusParams{
			ID:     deploymentID,
			Status: pgStatus,
		})
	}

	// Helper to emit a log line
	emitLog := func(level, source, message string) {
		entry := LogEntry{
			Timestamp: time.Now().UTC().Format(time.RFC3339),
			Level:     level,
			Message:   message,
			Source:    source,
		}
		stream.Publish(SSEEvent{Type: "log", Data: entry})

		// Persist to DB (fire-and-forget, don't block the pipeline)
		go func() {
			e.repo.InsertDeploymentLog(ctx, repository.InsertDeploymentLogParams{
				DeploymentId: deploymentID,
				Level:        level,
				Message:      message,
				Source:       source,
			})
		}()
	}

	// Helper to fail the deployment
	fail := func(errMsg, errCode string) {
		emitLog("error", "system", errMsg)
		stream.Publish(SSEEvent{Type: "status", Data: StatusUpdate{
			DeploymentID: cfg.DeploymentID,
			Status:       "failed",
			ErrorMessage: errMsg,
		}})
		stream.Publish(SSEEvent{Type: "done", Data: map[string]string{"status": "failed"}})

		e.repo.UpdateDeploymentFailed(ctx, repository.UpdateDeploymentFailedParams{
			ID:           deploymentID,
			ErrorMessage: pgtype.Text{String: errMsg, Valid: true},
			ErrorCode:    pgtype.Text{String: errCode, Valid: true},
		})
	}

	// Resolve the working directory
	workDir := cfg.CloneDir
	if cfg.RootDirectory != "" && cfg.RootDirectory != "./" && cfg.RootDirectory != "." {
		workDir = filepath.Join(cfg.CloneDir, strings.TrimPrefix(cfg.RootDirectory, "./"))
	}

	// Verify work directory exists
	if _, err := os.Stat(workDir); os.IsNotExist(err) {
		fail(fmt.Sprintf("Root directory '%s' not found in repository", cfg.RootDirectory), "ROOT_NOT_FOUND")
		return
	}

	// Mark as started
	var buildingStatus repository.DeploymentStatus
	buildingStatus.Scan("building")
	e.repo.UpdateDeploymentStarted(ctx, repository.UpdateDeploymentStartedParams{
		ID:     deploymentID,
		Status: buildingStatus,
	})

	emitLog("info", "system", "🚀 Deployment started")
	emitLog("info", "system", fmt.Sprintf("Working directory: %s", cfg.RootDirectory))

	// ── STEP 1: Install dependencies ──
	if cfg.InstallCommand != "" {
		updateStatus("building", "Installing dependencies...")
		emitLog("info", "install", fmt.Sprintf("Running: %s", cfg.InstallCommand))

		if err := e.runCommand(workDir, cfg.InstallCommand, cfg.EnvVars, stream, "install"); err != nil {
			fail(fmt.Sprintf("Install failed: %v", err), "INSTALL_FAILED")
			return
		}
		emitLog("info", "install", "✅ Dependencies installed successfully")
	}

	// ── STEP 2: Build ──
	if cfg.BuildCommand != "" {
		updateStatus("building", "Building project...")
		emitLog("info", "build", fmt.Sprintf("Running: %s", cfg.BuildCommand))

		if err := e.runCommand(workDir, cfg.BuildCommand, cfg.EnvVars, stream, "build"); err != nil {
			fail(fmt.Sprintf("Build failed: %v", err), "BUILD_FAILED")
			return
		}
		emitLog("info", "build", "✅ Build completed successfully")
	}

	// ── STEP 3: Deploy ──
	updateStatus("deploying", "Deploying to production...")

	buildDuration := int32(time.Since(startTime).Milliseconds())

	if cfg.ServiceType == "static_site" {
		emitLog("info", "deploy", "Deploying static site...")
		// For static sites: the output directory has the build artifacts
		// In production, you'd copy these to an Nginx serve directory
		outputPath := filepath.Join(workDir, cfg.OutputDirectory)
		if _, err := os.Stat(outputPath); os.IsNotExist(err) {
			fail(fmt.Sprintf("Output directory '%s' not found after build", cfg.OutputDirectory), "OUTPUT_NOT_FOUND")
			return
		}
		emitLog("info", "deploy", fmt.Sprintf("Static files ready at: %s", outputPath))
	} else {
		emitLog("info", "deploy", "Deploying web server...")
		// For web servers: the start command would be managed by a process manager (systemd, PM2, etc.)
		emitLog("info", "deploy", fmt.Sprintf("Start command: %s", cfg.StartCommand))
		emitLog("info", "deploy", fmt.Sprintf("Port: %d", cfg.Port))
	}

	// Mark as ready
	deployDuration := int32(time.Since(startTime).Milliseconds())

	var readyStatus repository.DeploymentStatus
	readyStatus.Scan("ready")

	e.repo.UpdateDeploymentFinished(ctx, repository.UpdateDeploymentFinishedParams{
		ID:              deploymentID,
		Status:          readyStatus,
		BuildDurationMs: pgtype.Int4{Int32: buildDuration, Valid: true},
		DeployDurationMs: pgtype.Int4{Int32: deployDuration, Valid: true},
	})

	// Set this deployment as the production deployment for the service
	var serviceID pgtype.UUID
	serviceID.Scan(cfg.ServiceID)
	e.repo.SetServiceProductionDeployment(ctx, repository.SetServiceProductionDeploymentParams{
		ID:                     serviceID,
		ProductionDeploymentId: pgtype.UUID{Bytes: deploymentID.Bytes, Valid: true},
	})

	emitLog("info", "system", fmt.Sprintf("✅ Deployment complete in %dms", deployDuration))

	stream.Publish(SSEEvent{Type: "status", Data: StatusUpdate{
		DeploymentID: cfg.DeploymentID,
		Status:       "ready",
		Message:      "Deployment is live!",
	}})
	stream.Publish(SSEEvent{Type: "done", Data: map[string]string{"status": "ready"}})
}

// runCommand executes a shell command, streaming stdout/stderr to the deployment stream.
func (e *Engine) runCommand(workDir, command string, envVars map[string]string, stream *DeploymentStream, source string) error {
	// Split command for exec
	parts := strings.Fields(command)
	if len(parts) == 0 {
		return fmt.Errorf("empty command")
	}

	cmd := exec.Command(parts[0], parts[1:]...)
	cmd.Dir = workDir

	// Set environment variables
	cmd.Env = os.Environ()
	for k, v := range envVars {
		cmd.Env = append(cmd.Env, fmt.Sprintf("%s=%s", k, v))
	}

	// Capture stdout and stderr
	stdout, err := cmd.StdoutPipe()
	if err != nil {
		return fmt.Errorf("failed to create stdout pipe: %w", err)
	}
	stderr, err := cmd.StderrPipe()
	if err != nil {
		return fmt.Errorf("failed to create stderr pipe: %w", err)
	}

	if err := cmd.Start(); err != nil {
		return fmt.Errorf("failed to start command: %w", err)
	}

	// Stream stdout and stderr concurrently
	var wg sync.WaitGroup
	wg.Add(2)

	streamReader := func(reader io.Reader, level string) {
		defer wg.Done()
		scanner := bufio.NewScanner(reader)
		scanner.Buffer(make([]byte, 1024*1024), 1024*1024) // 1MB buffer for long lines
		for scanner.Scan() {
			line := scanner.Text()
			if line == "" {
				continue
			}
			stream.Publish(SSEEvent{Type: "log", Data: LogEntry{
				Timestamp: time.Now().UTC().Format(time.RFC3339),
				Level:     level,
				Message:   line,
				Source:    source,
			}})
		}
	}

	go streamReader(stdout, "info")
	go streamReader(stderr, "warn")

	wg.Wait()

	if err := cmd.Wait(); err != nil {
		return fmt.Errorf("command exited with error: %w", err)
	}

	return nil
}

// init creates the deploify work directory if it doesn't exist
func init() {
	deployDir := filepath.Join(os.TempDir(), "deploify-builds")
	if err := os.MkdirAll(deployDir, 0755); err != nil {
		log.Printf("WARN: Failed to create deploify builds directory: %v", err)
	}
}
