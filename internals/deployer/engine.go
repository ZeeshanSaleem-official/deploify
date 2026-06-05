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
	GitRepoUrl      string
	GitBranch       string
	RootDirectory   string // Relative path within the repo (e.g., "./frontend")
	ServiceType     string // "static_site" or "web_server"
	InstallCommand  string
	BuildCommand    string
	StartCommand    string
	OutputDirectory string
	Port            int
	Runtime         string
	RuntimeVersion  string
	Subdomain       string
	CustomDomains   []string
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

	// ── STEP 0: Clone the Repository ──
	updateStatus("building", "Cloning repository...")
	emitLog("info", "system", fmt.Sprintf("Cloning %s (branch: %s)", cfg.GitRepoUrl, cfg.GitBranch))

	// Create a unique workspace for this deployment
	cloneDir := filepath.Join(os.TempDir(), "deploify-builds", cfg.DeploymentID)
	// Clean up just in case it already exists
	os.RemoveAll(cloneDir)

	cloneCmd := exec.Command("git", "clone", "--depth", "1", "-b", cfg.GitBranch, cfg.GitRepoUrl, cloneDir)
	cloneCmd.Env = append(os.Environ(), "GIT_TERMINAL_PROMPT=0")
	if cloneOut, err := cloneCmd.CombinedOutput(); err != nil {
		os.RemoveAll(cloneDir)
		fail(fmt.Sprintf("Failed to clone repository: %s - %v", string(cloneOut), err), "CLONE_FAILED")
		return
	}
	emitLog("info", "system", "✅ Repository cloned successfully")

	// Ensure we clean up the workspace after the deployment is finished
	defer func() {
		emitLog("info", "system", "Cleaning up workspace...")
		os.RemoveAll(cloneDir)
	}()

	// Resolve the working directory
	workDir := cloneDir
	if cfg.RootDirectory != "" && cfg.RootDirectory != "./" && cfg.RootDirectory != "." {
		workDir = filepath.Join(cloneDir, strings.TrimPrefix(cfg.RootDirectory, "./"))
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

	// ── STEP 1 & 2: Build Image with Nixpacks ──
	imageName := fmt.Sprintf("deploify-%s", cfg.DeploymentID)
	updateStatus("building", "Building Docker image with Nixpacks...")
	emitLog("info", "build", fmt.Sprintf("Building container image: %s", imageName))

	// Construct Dynamic Dockerfile based on Analyzer configuration
	var dockerfileBuilder strings.Builder

	if cfg.ServiceType == "static_site" {
		// Multi-stage build for static sites using Nginx
		dockerfileBuilder.WriteString(fmt.Sprintf("FROM %s:%s-alpine AS builder\nWORKDIR /app\nCOPY . .\n", cfg.Runtime, cfg.RuntimeVersion))
		
		for k := range cfg.EnvVars {
			dockerfileBuilder.WriteString(fmt.Sprintf("ARG %s\nENV %s=$%s\n", k, k, k))
		}
		
		if cfg.InstallCommand != "" {
			dockerfileBuilder.WriteString(fmt.Sprintf("RUN %s\n", cfg.InstallCommand))
		}
		if cfg.BuildCommand != "" {
			dockerfileBuilder.WriteString(fmt.Sprintf("RUN %s\n", cfg.BuildCommand))
		}
		
		outputDir := cfg.OutputDirectory
		if outputDir == "" {
			outputDir = "dist" // fallback
		}
		dockerfileBuilder.WriteString("FROM nginx:alpine\n")
		// Optional: Add a simple nginx conf if needed, or just rely on default.
		dockerfileBuilder.WriteString(fmt.Sprintf("COPY --from=builder /app/%s /usr/share/nginx/html\n", outputDir))
		dockerfileBuilder.WriteString("EXPOSE 80\nCMD [\"nginx\", \"-g\", \"daemon off;\"]\n")
	} else {
		// Standard build for web servers
		dockerfileBuilder.WriteString(fmt.Sprintf("FROM %s:%s-alpine\nWORKDIR /app\nCOPY . .\n", cfg.Runtime, cfg.RuntimeVersion))
		
		for k := range cfg.EnvVars {
			dockerfileBuilder.WriteString(fmt.Sprintf("ARG %s\nENV %s=$%s\n", k, k, k))
		}
		
		if cfg.InstallCommand != "" {
			dockerfileBuilder.WriteString(fmt.Sprintf("RUN %s\n", cfg.InstallCommand))
		}
		if cfg.BuildCommand != "" {
			dockerfileBuilder.WriteString(fmt.Sprintf("RUN %s\n", cfg.BuildCommand))
		}
		
		dockerfileBuilder.WriteString(fmt.Sprintf("ENV PORT=%d\nEXPOSE %d\nCMD [\"sh\", \"-c\", \"%s\"]\n", cfg.Port, cfg.Port, cfg.StartCommand))
	}

	dockerfileContent := dockerfileBuilder.String()

	// If it's a Go app, it needs 'golang' image instead of 'go'
	if cfg.Runtime == "go" {
		dockerfileContent = strings.Replace(dockerfileContent, "FROM go:", "FROM golang:", 1)
	}

	// Write Dockerfile to workspace
	dfPath := filepath.Join(workDir, "Dockerfile")
	if err := os.WriteFile(dfPath, []byte(dockerfileContent), 0644); err != nil {
		fail(fmt.Sprintf("Failed to write Dockerfile: %v", err), "BUILD_FAILED")
		return
	}

	buildArgs := []string{"build", "-t", imageName}
	for k, v := range cfg.EnvVars {
		buildArgs = append(buildArgs, "--build-arg", fmt.Sprintf("%s=%s", k, v))
	}
	buildArgs = append(buildArgs, ".")

	emitLog("info", "build", "Executing: docker build -t "+imageName+" . (with env vars)")
	
	if err := e.runCommandArgs(workDir, "docker", buildArgs, nil, stream, "build"); err != nil {
		fail(fmt.Sprintf("Docker build failed: %v", err), "BUILD_FAILED")
		return
	}
	emitLog("info", "build", "✅ Docker image built successfully")

	// ── STEP 3: Deploy (Run Container) ──
	updateStatus("deploying", "Starting container...")

	buildDuration := int32(time.Since(startTime).Milliseconds())

	// Stop and remove any existing container with this name
	containerName := fmt.Sprintf("deploify-svc-%s", cfg.ServiceID)
	_ = e.runCommand(workDir, fmt.Sprintf("docker rm -f %s", containerName), nil, stream, "system")

	// For static sites, Nginx runs on 80. For web servers, it's cfg.Port.
	internalPort := cfg.Port
	if cfg.ServiceType == "static_site" {
		internalPort = 80 // Nginx default
	}

	// Ensure the Traefik network exists
	_ = e.runCommand(workDir, "docker network create webproxy", nil, stream, "system")

	// Run the container attached to the Traefik network with routing labels.
	// We no longer bind to a host port natively, Traefik handles the routing.
	
	hostRules := []string{fmt.Sprintf("Host(`%s.deploify.cloud`)", cfg.Subdomain)}
	for _, domain := range cfg.CustomDomains {
		hostRules = append(hostRules, fmt.Sprintf("Host(`%s`)", domain))
	}
	hostRule := strings.Join(hostRules, " || ")
	
	runArgs := []string{
		"run", "-d", "--name", containerName,
		"--network", "webproxy",
		"-l", "traefik.enable=true",
		"-l", fmt.Sprintf("traefik.http.routers.%s.rule=%s", containerName, hostRule),
		"-l", fmt.Sprintf("traefik.http.routers.%s.entrypoints=websecure", containerName),
		"-l", fmt.Sprintf("traefik.http.routers.%s.tls.certresolver=myresolver", containerName),
		"-l", fmt.Sprintf("traefik.http.services.%s.loadbalancer.server.port=%d", containerName, internalPort),
	}

	for k, v := range cfg.EnvVars {
		runArgs = append(runArgs, "-e", fmt.Sprintf("%s=%s", k, v))
	}

	runArgs = append(runArgs, fmt.Sprintf("deploify-%s", cfg.DeploymentID))

	// For logging, we create a safe string that masks secrets
	safeLogArgs := make([]string, len(runArgs))
	copy(safeLogArgs, runArgs)
	for i, arg := range safeLogArgs {
		if arg == "-e" && i+1 < len(safeLogArgs) {
			parts := strings.SplitN(safeLogArgs[i+1], "=", 2)
			if len(parts) == 2 {
				safeLogArgs[i+1] = fmt.Sprintf("%s=***", parts[0])
			}
		}
	}

	emitLog("info", "deploy", fmt.Sprintf("Executing: docker %s", strings.Join(safeLogArgs, " ")))

	if err := e.runCommandArgs(workDir, "docker", runArgs, nil, stream, "deploy"); err != nil {
		fail(fmt.Sprintf("Failed to start container: %v", err), "DEPLOY_FAILED")
		return
	}
	
	emitLog("info", "deploy", "✅ Container is running and connected to proxy!")

	// Mark as ready
	deployDuration := int32(time.Since(startTime).Milliseconds())

	var readyStatus repository.DeploymentStatus
	readyStatus.Scan("ready")

	e.repo.UpdateDeploymentFinished(ctx, repository.UpdateDeploymentFinishedParams{
		ID:              deploymentID,
		Status:          readyStatus,
		BuildDurationMs: pgtype.Int4{Int32: buildDuration, Valid: true},
		DeployDurationMs: pgtype.Int4{Int32: deployDuration, Valid: true},
		DeploymentUrl:   pgtype.Text{String: fmt.Sprintf("https://%s.deploify.cloud", cfg.Subdomain), Valid: true},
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

// runCommand executes a shell command by splitting fields. Deprecated for complex args.
func (e *Engine) runCommand(workDir, command string, envVars map[string]string, stream *DeploymentStream, source string) error {
	parts := strings.Fields(command)
	if len(parts) == 0 {
		return fmt.Errorf("empty command")
	}
	return e.runCommandArgs(workDir, parts[0], parts[1:], envVars, stream, source)
}

// runCommandArgs safely executes a command with explicitly provided arguments.
func (e *Engine) runCommandArgs(workDir, name string, args []string, envVars map[string]string, stream *DeploymentStream, source string) error {
	cmd := exec.Command(name, args...)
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