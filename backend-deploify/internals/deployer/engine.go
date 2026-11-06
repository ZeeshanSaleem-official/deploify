package deployer

import (
	"bufio"
	"context"
	"fmt"
	"io"
	"log"
	"os"
	"os/exec"
	"path"
	"path/filepath"
	"sort"
	"strings"
	"sync"
	"time"

	"github.com/ixismail/backend-deploify/internals/database/repository"
	"github.com/jackc/pgx/v5/pgtype"
)

type DeployConfig struct {
	DeploymentID    string
	ServiceID       string
	GitRepoUrl      string
	GitBranch       string
	RootDirectory   string
	ServiceType     string
	InstallCommand  string
	BuildCommand    string
	StartCommand    string
	OutputDirectory string
	Port            int
	Runtime         string
	RuntimeVersion  string
	Subdomain       string
	CustomDomains   []string
	EnvVars         map[string]string
}

type Engine struct {
	mu          sync.RWMutex
	streams     map[string]*DeploymentStream // deploymentID -> stream
	repo        *repository.Queries
	environment string
}

// NewEngine creates a deployment Engine reading ENVIRONMENT from the process env.
func NewEngine(repo *repository.Queries) *Engine {
	return NewEngineWithEnv(repo, os.Getenv("ENVIRONMENT"))
}

// NewEngineWithEnv creates a deployment Engine configured for the target runtime environment ("prod" vs local/dev).
func NewEngineWithEnv(repo *repository.Queries, environment string) *Engine {
	return &Engine{
		streams:     make(map[string]*DeploymentStream),
		repo:        repo,
		environment: strings.TrimSpace(environment),
	}
}

func (e *Engine) GetStream(deploymentID string) *DeploymentStream {
	e.mu.RLock()
	defer e.mu.RUnlock()
	return e.streams[deploymentID]
}

// buildTraefikRouting builds Traefik container labels and the public deployment URL.
// In production it enforces HTTPS (`websecure` + `myresolver` on `.deploify.cloud`);
// in non-prod/local Docker Compose it uses Traefik's `web` HTTP entrypoint and adds
// a `.localhost` rule so evaluators can reach deployed apps locally with zero DNS setup.
func buildTraefikRouting(environment, containerName, subdomain string, customDomains []string, internalPort int) ([]string, string) {
	isProd := strings.EqualFold(strings.TrimSpace(environment), "prod")

	var hostRules []string
	if !isProd {
		hostRules = append(hostRules, fmt.Sprintf("Host(`%s.localhost`)", subdomain))
	}
	hostRules = append(hostRules, fmt.Sprintf("Host(`%s.deploify.cloud`)", subdomain))
	for _, domain := range customDomains {
		if d := strings.TrimSpace(domain); d != "" {
			hostRules = append(hostRules, fmt.Sprintf("Host(`%s`)", d))
		}
	}
	hostRule := strings.Join(hostRules, " || ")

	labels := []string{
		"-l", "traefik.enable=true",
		"-l", fmt.Sprintf("traefik.http.routers.%s.rule=%s", containerName, hostRule),
	}
	deploymentURL := fmt.Sprintf("http://%s.localhost", subdomain)
	if isProd {
		labels = append(labels,
			"-l", fmt.Sprintf("traefik.http.routers.%s.entrypoints=websecure", containerName),
			"-l", fmt.Sprintf("traefik.http.routers.%s.tls.certresolver=myresolver", containerName),
		)
		deploymentURL = fmt.Sprintf("https://%s.deploify.cloud", subdomain)
	} else {
		labels = append(labels,
			"-l", fmt.Sprintf("traefik.http.routers.%s.entrypoints=web", containerName),
		)
	}
	labels = append(labels,
		"-l", fmt.Sprintf("traefik.http.services.%s.loadbalancer.server.port=%d", containerName, internalPort),
	)
	return labels, deploymentURL
}

// ServiceContainerName returns the deterministic Docker container name for a service.
func ServiceContainerName(serviceID string) string {
	return fmt.Sprintf("deploify-svc-%s", strings.TrimSpace(serviceID))
}

// RemoveServiceContainer forcefully stops and removes a deployed service container if present.
func (e *Engine) RemoveServiceContainer(ctx context.Context, serviceID string) error {
	cleanID := strings.TrimSpace(serviceID)
	if cleanID == "" {
		return nil
	}
	if ctx == nil {
		ctx = context.Background()
	}
	rmCtx, cancel := context.WithTimeout(ctx, 15*time.Second)
	defer cancel()

	out, err := exec.CommandContext(rmCtx, "docker", "rm", "-f", ServiceContainerName(cleanID)).CombinedOutput()
	if err != nil {
		msg := strings.TrimSpace(string(out))
		if strings.Contains(msg, "No such container") {
			return nil
		}
		if msg != "" {
			return fmt.Errorf("%s: %w", msg, err)
		}
		return err
	}
	return nil
}

func (e *Engine) Deploy(cfg DeployConfig) {
	stream := NewDeploymentStream()
	e.mu.Lock()
	e.streams[cfg.DeploymentID] = stream
	e.mu.Unlock()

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

func (e *Engine) runPipeline(cfg DeployConfig, stream *DeploymentStream) {
	ctx := context.Background()
	startTime := time.Now()

	var deploymentID pgtype.UUID
	deploymentID.Scan(cfg.DeploymentID)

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

	emitLog := func(level, source, message string) {
		entry := LogEntry{
			Timestamp: time.Now().UTC().Format(time.RFC3339),
			Level:     level,
			Message:   message,
			Source:    source,
		}
		stream.Publish(SSEEvent{Type: "log", Data: entry})

		go func() {
			e.repo.InsertDeploymentLog(ctx, repository.InsertDeploymentLogParams{
				DeploymentId: deploymentID,
				Level:        level,
				Message:      message,
				Source:       source,
			})
		}()
	}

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

	updateStatus("building", "Cloning repository...")
	emitLog("info", "system", fmt.Sprintf("Cloning %s (branch: %s)", cfg.GitRepoUrl, cfg.GitBranch))

	cloneDir := filepath.Join(os.TempDir(), "deploify-builds", cfg.DeploymentID)
	os.RemoveAll(cloneDir)

	cloneCmd := exec.Command("git", "clone", "--depth", "1", "-b", cfg.GitBranch, cfg.GitRepoUrl, cloneDir)
	cloneCmd.Env = append(os.Environ(), "GIT_TERMINAL_PROMPT=0")
	if cloneOut, err := cloneCmd.CombinedOutput(); err != nil {
		os.RemoveAll(cloneDir)
		fail(fmt.Sprintf("Failed to clone repository: %s - %v", string(cloneOut), err), "CLONE_FAILED")
		return
	}
	emitLog("info", "system", "✅ Repository cloned successfully")

	defer func() {
		emitLog("info", "system", "Cleaning up workspace...")
		os.RemoveAll(cloneDir)
	}()

	workDir := cloneDir
	if cfg.RootDirectory != "" && cfg.RootDirectory != "./" && cfg.RootDirectory != "." {
		workDir = filepath.Join(cloneDir, strings.TrimPrefix(cfg.RootDirectory, "./"))
	}

	if _, err := os.Stat(workDir); os.IsNotExist(err) {
		fail(fmt.Sprintf("Root directory '%s' not found in repository", cfg.RootDirectory), "ROOT_NOT_FOUND")
		return
	}

	var buildingStatus repository.DeploymentStatus
	buildingStatus.Scan("building")
	e.repo.UpdateDeploymentStarted(ctx, repository.UpdateDeploymentStartedParams{
		ID:     deploymentID,
		Status: buildingStatus,
	})

	emitLog("info", "system", "🚀 Deployment started")
	emitLog("info", "system", fmt.Sprintf("Working directory: %s", cfg.RootDirectory))

	imageName := fmt.Sprintf("deploify-%s", cfg.DeploymentID)
	updateStatus("building", "Synthesizing optimized multi-stage Dockerfile...")
	emitLog("info", "build", fmt.Sprintf("Building container image: %s", imageName))

	dfPath := filepath.Join(workDir, "Dockerfile")
	if strings.EqualFold(strings.TrimSpace(cfg.Runtime), "docker") {
		if _, err := os.Stat(dfPath); os.IsNotExist(err) {
			fail("Runtime 'docker' selected but no Dockerfile found in repository", "BUILD_FAILED")
			return
		}
		emitLog("info", "build", "Using repository's native Dockerfile")
	} else {
		dockerfileContent := generateDockerfile(cfg)
		if err := os.WriteFile(dfPath, []byte(dockerfileContent), 0644); err != nil {
			fail(fmt.Sprintf("Failed to write Dockerfile: %v", err), "BUILD_FAILED")
			return
		}
	}

	envKeys := sortedEnvKeys(cfg.EnvVars)
	buildArgs := []string{"build", "-t", imageName}
	for _, k := range envKeys {
		buildArgs = append(buildArgs, "--build-arg", fmt.Sprintf("%s=%s", k, cfg.EnvVars[k]))
	}
	buildArgs = append(buildArgs, ".")

	emitLog("info", "build", "Executing: docker build -t "+imageName+" . (with env vars)")
	
	if err := e.runCommandArgs(workDir, "docker", buildArgs, nil, stream, "build"); err != nil {
		fail(fmt.Sprintf("Docker build failed: %v", err), "BUILD_FAILED")
		return
	}
	emitLog("info", "build", "✅ Docker image built successfully")

	updateStatus("deploying", "Starting container...")

	buildDuration := int32(time.Since(startTime).Milliseconds())

	containerName := ServiceContainerName(cfg.ServiceID)
	_ = e.runCommand(workDir, fmt.Sprintf("docker rm -f %s", containerName), nil, stream, "system")

	// For static sites, Nginx runs on 80. For web servers, it's cfg.Port.
	internalPort := cfg.Port
	if cfg.ServiceType == "static_site" {
		internalPort = 80
	} else if internalPort <= 0 {
		internalPort = defaultRuntimePort(strings.ToLower(strings.TrimSpace(cfg.Runtime)))
	}

	_ = e.runCommand(workDir, "docker network create webproxy", nil, stream, "system")

	// Run the container attached to the Traefik network using Event-Driven Dynamic Reverse Proxying labels.
	// Traefik discovers container lifecycle events dynamically via the Docker socket without reload downtime.
	traefikLabels, deploymentURL := buildTraefikRouting(e.environment, containerName, cfg.Subdomain, cfg.CustomDomains, internalPort)

	runArgs := []string{
		"run", "-d", "--name", containerName,
		"--network", "webproxy",
	}
	runArgs = append(runArgs, traefikLabels...)

	for _, k := range envKeys {
		runArgs = append(runArgs, "-e", fmt.Sprintf("%s=%s", k, cfg.EnvVars[k]))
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

	deployDuration := int32(time.Since(startTime).Milliseconds())

	var readyStatus repository.DeploymentStatus
	readyStatus.Scan("ready")

	e.repo.UpdateDeploymentFinished(ctx, repository.UpdateDeploymentFinishedParams{
		ID:              deploymentID,
		Status:          readyStatus,
		BuildDurationMs: pgtype.Int4{Int32: buildDuration, Valid: true},
		DeployDurationMs: pgtype.Int4{Int32: deployDuration, Valid: true},
		DeploymentUrl:   pgtype.Text{String: deploymentURL, Valid: true},
	})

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

func (e *Engine) runCommandArgs(workDir, name string, args []string, envVars map[string]string, stream *DeploymentStream, source string) error {
	cmd := exec.Command(name, args...)
	cmd.Dir = workDir

	cmd.Env = os.Environ()
	for k, v := range envVars {
		cmd.Env = append(cmd.Env, fmt.Sprintf("%s=%s", k, v))
	}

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

func init() {
	deployDir := filepath.Join(os.TempDir(), "deploify-builds")
	if err := os.MkdirAll(deployDir, 0755); err != nil {
		log.Printf("WARN: Failed to create deploify builds directory: %v", err)
	}
}

var defaultVersionsByRuntime = map[string]string{
	"node":   "20",
	"go":     "1.22",
	"python": "3.12",
	"php":    "8.2",
	"ruby":   "3.2",
}

var defaultPortsByRuntime = map[string]int{
	"node":   3000,
	"go":     8080,
	"python": 8000,
	"php":    8000,
	"ruby":   3000,
}

func defaultRuntimeVersion(runtime, version string) string {
	if v := strings.TrimSpace(version); v != "" {
		return v
	}
	if def, ok := defaultVersionsByRuntime[runtime]; ok {
		return def
	}
	return "latest"
}

func defaultRuntimePort(runtime string) int {
	if port, ok := defaultPortsByRuntime[runtime]; ok {
		return port
	}
	return 3000
}

func builderBaseImage(runtime, version string) string {
	if runtime == "go" {
		return fmt.Sprintf("golang:%s-alpine", version)
	}
	if version == "latest" {
		return runtime + ":alpine"
	}
	return fmt.Sprintf("%s:%s-alpine", runtime, version)
}

func sortedEnvKeys(envVars map[string]string) []string {
	keys := make([]string, 0, len(envVars))
	for k := range envVars {
		if k != "" {
			keys = append(keys, k)
		}
	}
	sort.Strings(keys)
	return keys
}

func writeSortedEnvArgs(b *strings.Builder, envVars map[string]string) {
	for _, k := range sortedEnvKeys(envVars) {
		b.WriteString(fmt.Sprintf("ARG %s\nENV %s=$%s\n", k, k, k))
	}
}

func escapeDockerDoubleQuotes(cmd string) string {
	cmd = strings.ReplaceAll(cmd, "\\", "\\\\")
	return strings.ReplaceAll(cmd, "\"", "\\\"")
}

func buildStaticOutputCopyCommand(rawOutputDir string) string {
	cleaned := strings.TrimSpace(strings.ReplaceAll(rawOutputDir, "\"", ""))
	switch cleaned {
	case "":
		cleaned = "dist"
	case ".", "./":
		cleaned = "."
	default:
		cleaned = strings.Trim(strings.TrimPrefix(cleaned, "./"), "/")
		if cleaned == "" {
			cleaned = "dist"
		}
	}

	candidates := []string{cleaned}
	seen := map[string]bool{cleaned: true}
	for _, fallback := range []string{"dist", "build", "out"} {
		if !seen[fallback] {
			seen[fallback] = true
			candidates = append(candidates, fallback)
		}
	}

	branches := make([]string, 0, len(candidates))
	for i, dir := range candidates {
		kw := "elif"
		if i == 0 {
			kw = "if"
		}
		branches = append(branches, fmt.Sprintf(`%s [ -d "%s" ]; then cp -r "%s" /deploify_out`, kw, dir, dir))
	}

	return "rm -rf /deploify_out && (" + strings.Join(branches, "; ") + "; else exit 1; fi)"
}

// generateDockerfile synthesizes an optimized multi-stage or runtime Dockerfile from DeployConfig.
func generateDockerfile(cfg DeployConfig) string {
	runtime := strings.ToLower(strings.TrimSpace(cfg.Runtime))
	if runtime == "" {
		runtime = "node"
	}
	version := defaultRuntimeVersion(runtime, cfg.RuntimeVersion)

	var b strings.Builder

	if cfg.ServiceType == "static_site" {
		b.WriteString(fmt.Sprintf("FROM %s AS builder\nWORKDIR /app\nCOPY . .\n", builderBaseImage(runtime, version)))
		writeSortedEnvArgs(&b, cfg.EnvVars)
		if installCmd := strings.TrimSpace(cfg.InstallCommand); installCmd != "" {
			b.WriteString(fmt.Sprintf("RUN %s\n", installCmd))
		}
		if buildCmd := strings.TrimSpace(cfg.BuildCommand); buildCmd != "" {
			b.WriteString(fmt.Sprintf("RUN %s\n", buildCmd))
		}
		b.WriteString(fmt.Sprintf("RUN %s\n", buildStaticOutputCopyCommand(cfg.OutputDirectory)))
		b.WriteString("FROM nginx:alpine\n")
		b.WriteString("COPY --from=builder /deploify_out /usr/share/nginx/html\n")
		b.WriteString("EXPOSE 80\nCMD [\"nginx\", \"-g\", \"daemon off;\"]\n")
		return b.String()
	}

	if runtime == "go" {
		return generateGoDockerfile(cfg, version)
	}

	port := cfg.Port
	if port <= 0 {
		port = defaultRuntimePort(runtime)
	}

	b.WriteString(fmt.Sprintf("FROM %s\nWORKDIR /app\nCOPY . .\n", builderBaseImage(runtime, version)))
	writeSortedEnvArgs(&b, cfg.EnvVars)
	if installCmd := strings.TrimSpace(cfg.InstallCommand); installCmd != "" {
		b.WriteString(fmt.Sprintf("RUN %s\n", installCmd))
	}
	if buildCmd := strings.TrimSpace(cfg.BuildCommand); buildCmd != "" {
		b.WriteString(fmt.Sprintf("RUN %s\n", buildCmd))
	}

	b.WriteString(fmt.Sprintf("ENV PORT=%d\nEXPOSE %d\n", port, port))
	if startCmd := strings.TrimSpace(cfg.StartCommand); startCmd != "" {
		b.WriteString(fmt.Sprintf("CMD [\"sh\", \"-c\", \"%s\"]\n", escapeDockerDoubleQuotes(startCmd)))
	}
	return b.String()
}

func generateGoDockerfile(cfg DeployConfig, version string) string {
	port := cfg.Port
	if port <= 0 {
		port = defaultRuntimePort("go")
	}

	buildCmd, containerSrc, containerDst, defaultStart := normalizeGoBuild(cfg.BuildCommand, cfg.StartCommand)
	startCmd := strings.TrimSpace(cfg.StartCommand)
	if startCmd == "" {
		startCmd = defaultStart
	}

	var b strings.Builder
	b.WriteString(fmt.Sprintf("FROM %s AS builder\nWORKDIR /app\nCOPY . .\n", builderBaseImage("go", version)))
	writeSortedEnvArgs(&b, cfg.EnvVars)
	if installCmd := strings.TrimSpace(cfg.InstallCommand); installCmd != "" {
		b.WriteString(fmt.Sprintf("RUN %s\n", installCmd))
	}
	b.WriteString("ENV CGO_ENABLED=0 GOOS=linux\n")
	b.WriteString(fmt.Sprintf("RUN %s\n", buildCmd))

	b.WriteString("FROM alpine:3.19\n")
	b.WriteString("RUN apk --no-cache add ca-certificates\n")
	b.WriteString("WORKDIR /app\n")
	b.WriteString(fmt.Sprintf("COPY --from=builder %s %s\n", containerSrc, containerDst))
	b.WriteString(fmt.Sprintf("ENV PORT=%d\nEXPOSE %d\n", port, port))
	b.WriteString(fmt.Sprintf("CMD [\"sh\", \"-c\", \"%s\"]\n", escapeDockerDoubleQuotes(startCmd)))
	return b.String()
}

func normalizeGoBuild(rawBuildCmd, rawStartCmd string) (buildCmd, containerSrc, containerDst, defaultStart string) {
	buildCmd = strings.TrimSpace(rawBuildCmd)
	if buildCmd == "" {
		return `go build -ldflags="-s -w" -o app .`, "/app/app", "/app/app", "./app"
	}

	var rawOut string
	tokens := strings.Fields(buildCmd)
	isGoBuild := len(tokens) >= 2 && tokens[0] == "go" && tokens[1] == "build"

	for i := 0; i < len(tokens); i++ {
		tok := tokens[i]
		if tok == "-o" && i+1 < len(tokens) {
			rawOut = tokens[i+1]
			break
		}
		if strings.HasPrefix(tok, "-o=") {
			rawOut = strings.TrimPrefix(tok, "-o=")
			break
		}
	}

	if isGoBuild {
		hasLdflags := strings.Contains(buildCmd, "-ldflags")
		var prefix []string
		prefix = append(prefix, tokens[0], tokens[1])
		if !hasLdflags {
			prefix = append(prefix, `-ldflags="-s -w"`)
		}
		if rawOut == "" {
			rawOut = "app"
			prefix = append(prefix, "-o", rawOut)
		}
		buildCmd = strings.Join(append(prefix, tokens[2:]...), " ")
	} else if rawOut == "" {
		startFields := strings.Fields(strings.TrimSpace(rawStartCmd))
		if len(startFields) > 0 && strings.HasPrefix(startFields[0], "./") {
			rawOut = strings.TrimPrefix(startFields[0], "./")
		} else {
			rawOut = "app"
		}
	}

	cleanOut := path.Clean(strings.ReplaceAll(rawOut, "\\", "/"))
	if strings.HasPrefix(cleanOut, "/app/") {
		containerSrc = cleanOut
		containerDst = cleanOut
		defaultStart = "./" + strings.TrimPrefix(cleanOut, "/app/")
	} else if strings.HasPrefix(cleanOut, "/") {
		containerSrc = cleanOut
		base := path.Base(cleanOut)
		containerDst = "/app/" + base
		defaultStart = "./" + base
	} else {
		rel := strings.TrimPrefix(cleanOut, "./")
		if rel == "" || rel == "." {
			rel = "app"
		}
		containerSrc = "/app/" + rel
		containerDst = "/app/" + rel
		defaultStart = "./" + rel
	}

	return buildCmd, containerSrc, containerDst, defaultStart
}