package handlers

import (
	"bufio"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"os/exec"
	"strconv"
	"strings"

	"github.com/go-chi/chi/v5"
	"github.com/ixismail/backend-deploify/internals/api/dtos"
	middleware "github.com/ixismail/backend-deploify/internals/api/middlerware"
	"github.com/ixismail/backend-deploify/internals/api/services"
	"github.com/ixismail/backend-deploify/internals/api/utils/apperr"
	"github.com/ixismail/backend-deploify/internals/api/utils/jwt"
	"github.com/ixismail/backend-deploify/internals/api/utils/req"
	"github.com/ixismail/backend-deploify/internals/api/utils/res"
	"github.com/ixismail/backend-deploify/internals/api/utils/validator"
	"github.com/ixismail/backend-deploify/internals/config"
	"github.com/ixismail/backend-deploify/internals/deployer"
)

// ProjectHandler manages HTTP requests for projects and deployments.
type ProjectHandler struct {
	service *services.ProjectService
}

// NewProjectHandler creates a new instance of ProjectHandler.
func NewProjectHandler(service *services.ProjectService) *ProjectHandler {
	return &ProjectHandler{
		service: service,
	}
}

// HandleAnalyzeRepo accepts a git URL, clones the repo, analyzes its structure,
// and returns the detected services/frameworks.
// POST /api/v1/projects/analyze
func (h *ProjectHandler) HandleAnalyzeRepo(w http.ResponseWriter, r *http.Request) {

	r.Body = http.MaxBytesReader(w, r.Body, config.MaxRequestBodySize)

	var reqDto dtos.AnalyzeRepoRequest
	if err := req.Decode(r, &reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest("Invalid request payload."))
		return
	}
	if err := validator.ValidateStruct(reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest(err.Error()))
		return
	}

	claims := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)

	result, err := h.service.AnalyzeRepo(r.Context(), claims.UserID, reqDto)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "Repository analyzed successfully.", http.StatusOK, result)
}

// HandleCreateProject creates a new project with services and triggers deployments.
// POST /api/v1/projects
func (h *ProjectHandler) HandleCreateProject(w http.ResponseWriter, r *http.Request) {

	r.Body = http.MaxBytesReader(w, r.Body, config.MaxRequestBodySize)

	claims := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)

	var reqDto dtos.CreateProjectRequest
	if err := req.Decode(r, &reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest("Invalid request payload."))
		return
	}
	if err := validator.ValidateStruct(reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest(err.Error()))
		return
	}

	result, err := h.service.CreateProjectAndDeploy(r.Context(), claims.UserID, reqDto)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "Project created and deployment started.", http.StatusCreated, result)
}

// HandleGetProject retrieves a project by its ID.
// GET /api/v1/projects/{projectId}
func (h *ProjectHandler) HandleGetProject(w http.ResponseWriter, r *http.Request) {

	projectID := chi.URLParam(r, "projectId")
	if projectID == "" {
		res.HandleAPIError(w, apperr.NewBadRequest("Project ID is required."))
		return
	}

	result, err := h.service.GetProject(r.Context(), projectID)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "Project retrieved successfully.", http.StatusOK, result)
}

// HandleDeleteProject deletes a project by its ID.
// DELETE /api/v1/projects/{projectId}
func (h *ProjectHandler) HandleDeleteProject(w http.ResponseWriter, r *http.Request) {
	projectID := chi.URLParam(r, "projectId")
	if projectID == "" {
		res.HandleAPIError(w, apperr.NewBadRequest("Project ID is required."))
		return
	}

	claims := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)

	err := h.service.DeleteProject(r.Context(), claims.UserID, projectID)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "Project deleted successfully.", http.StatusOK, nil)
}

// HandleUpdateProjectName updates a project's name.
// PATCH /api/v1/projects/{projectId}/name
func (h *ProjectHandler) HandleUpdateProjectName(w http.ResponseWriter, r *http.Request) {
	projectID := chi.URLParam(r, "projectId")
	if projectID == "" {
		res.HandleAPIError(w, apperr.NewBadRequest("Project ID is required."))
		return
	}

	claims := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)

	r.Body = http.MaxBytesReader(w, r.Body, config.MaxRequestBodySize)

	var reqDto dtos.UpdateProjectNameRequest
	if err := req.Decode(r, &reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest("Invalid request payload."))
		return
	}
	if err := validator.ValidateStruct(reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest(err.Error()))
		return
	}

	result, err := h.service.UpdateProjectName(r.Context(), claims.UserID, projectID, reqDto.Name)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "Project name updated successfully.", http.StatusOK, result)
}

// HandleUpdateProjectSlug updates a project's slug.
// PATCH /api/v1/projects/{projectId}/slug
func (h *ProjectHandler) HandleUpdateProjectSlug(w http.ResponseWriter, r *http.Request) {
	projectID := chi.URLParam(r, "projectId")
	if projectID == "" {
		res.HandleAPIError(w, apperr.NewBadRequest("Project ID is required."))
		return
	}

	claims := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)

	r.Body = http.MaxBytesReader(w, r.Body, config.MaxRequestBodySize)

	var reqDto dtos.UpdateProjectSlugRequest
	if err := req.Decode(r, &reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest("Invalid request payload."))
		return
	}
	if err := validator.ValidateStruct(reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest(err.Error()))
		return
	}

	result, err := h.service.UpdateProjectSlug(r.Context(), claims.UserID, projectID, reqDto.Slug)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "Project slug updated successfully.", http.StatusOK, result)
}

// HandleUpdateProjectDescription updates a project's description.
// PATCH /api/v1/projects/{projectId}/description
func (h *ProjectHandler) HandleUpdateProjectDescription(w http.ResponseWriter, r *http.Request) {
	projectID := chi.URLParam(r, "projectId")
	if projectID == "" {
		res.HandleAPIError(w, apperr.NewBadRequest("Project ID is required."))
		return
	}

	claims := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)

	r.Body = http.MaxBytesReader(w, r.Body, config.MaxRequestBodySize)

	var reqDto dtos.UpdateProjectDescriptionRequest
	if err := req.Decode(r, &reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest("Invalid request payload."))
		return
	}
	if err := validator.ValidateStruct(reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest(err.Error()))
		return
	}

	result, err := h.service.UpdateProjectDescription(r.Context(), claims.UserID, projectID, reqDto.Description)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "Project description updated successfully.", http.StatusOK, result)
}

// HandleToggleProjectFavorite toggles a project's favorite status.
// PATCH /api/v1/projects/{projectId}/favorite
func (h *ProjectHandler) HandleToggleProjectFavorite(w http.ResponseWriter, r *http.Request) {
	projectID := chi.URLParam(r, "projectId")
	if projectID == "" {
		res.HandleAPIError(w, apperr.NewBadRequest("Project ID is required."))
		return
	}

	claims := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)

	r.Body = http.MaxBytesReader(w, r.Body, config.MaxRequestBodySize)

	var reqDto dtos.ToggleProjectFavoriteRequest
	if err := req.Decode(r, &reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest("Invalid request payload."))
		return
	}
	if err := validator.ValidateStruct(reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest(err.Error()))
		return
	}

	result, err := h.service.ToggleProjectFavorite(r.Context(), claims.UserID, projectID, reqDto.IsFavorite)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	statusMsg := "Project removed from favorites."
	if reqDto.IsFavorite {
		statusMsg = "Project added to favorites."
	}
	res.JSON(w, statusMsg, http.StatusOK, result)
}

// HandleListProjects returns a paginated list of projects for the authenticated user.
// GET /api/v1/projects?limit=10&offset=0
func (h *ProjectHandler) HandleListProjects(w http.ResponseWriter, r *http.Request) {

	claims := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)

	limit, _ := strconv.Atoi(r.URL.Query().Get("limit"))
	offset, _ := strconv.Atoi(r.URL.Query().Get("offset"))

	if limit <= 0 || limit > 50 {
		limit = 20
	}
	if offset < 0 {
		offset = 0
	}

	result, err := h.service.ListProjects(r.Context(), claims.UserID, limit, offset)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "Projects retrieved successfully.", http.StatusOK, result)
}

// HandleListDeployments returns a paginated list of deployments for the authenticated user's projects.
// GET /api/v1/deployments?limit=10&offset=0
func (h *ProjectHandler) HandleListDeployments(w http.ResponseWriter, r *http.Request) {

	claims := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)

	limit, _ := strconv.Atoi(r.URL.Query().Get("limit"))
	offset, _ := strconv.Atoi(r.URL.Query().Get("offset"))

	if limit <= 0 || limit > 50 {
		limit = 20
	}
	if offset < 0 {
		offset = 0
	}

	result, err := h.service.ListDeployments(r.Context(), claims.UserID, limit, offset)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "Deployments retrieved successfully.", http.StatusOK, result)
}

// HandleDeploymentSSE streams real-time deployment logs and status via Server-Sent Events.
// GET /api/v1/deployments/{deploymentId}/stream
func (h *ProjectHandler) HandleDeploymentSSE(w http.ResponseWriter, r *http.Request) {

	deploymentID := chi.URLParam(r, "deploymentId")
	if deploymentID == "" {
		res.HandleAPIError(w, apperr.NewBadRequest("Deployment ID is required."))
		return
	}

	// Get the deployment stream
	stream := h.service.GetDeploymentStream(deploymentID)
	if stream == nil {
		res.HandleAPIError(w, apperr.NewNotFound("Deployment stream not found. The deployment may have already completed."))
		return
	}

	// Set SSE headers
	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-cache")
	w.Header().Set("Connection", "keep-alive")
	w.Header().Set("X-Accel-Buffering", "no") // Disable nginx buffering

	flusher, ok := w.(http.Flusher)
	if !ok {
		res.HandleAPIError(w, apperr.NewInternal(nil, "Streaming not supported."))
		return
	}

	// Subscribe to the stream
	ch := stream.Subscribe()
	defer stream.Unsubscribe(ch)

	// Send initial connection event
	fmt.Fprintf(w, "event: connected\ndata: {\"deploymentId\":\"%s\"}\n\n", deploymentID)
	flusher.Flush()

	// Stream events until the client disconnects or deployment completes
	for {
		select {
		case <-r.Context().Done():
			// Client disconnected
			return

		case event, ok := <-ch:
			if !ok {
				// Stream was closed (deployment finished)
				fmt.Fprintf(w, "event: close\ndata: {\"reason\":\"stream_ended\"}\n\n")
				flusher.Flush()
				return
			}

			// Marshal the event data
			data, err := json.Marshal(event)
			if err != nil {
				continue
			}

			// Write standard SSE format (so EventSource.onmessage fires)
			fmt.Fprintf(w, "data: %s\n\n", string(data))
			flusher.Flush()

			// If this is a "done" event, stop streaming
			if event.Type == "done" {
				return
			}
		}
	}
}

// HandleGetDeploymentLogs retrieves persisted logs for a completed deployment.
// GET /api/v1/deployments/{deploymentId}/logs
func (h *ProjectHandler) HandleGetDeploymentLogs(w http.ResponseWriter, r *http.Request) {

	deploymentID := chi.URLParam(r, "deploymentId")
	if deploymentID == "" {
		res.HandleAPIError(w, apperr.NewBadRequest("Deployment ID is required."))
		return
	}

	result, err := h.service.GetDeploymentLogs(r.Context(), deploymentID)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "Deployment logs retrieved successfully.", http.StatusOK, result)
}

// HandleServiceLogsSSE streams real-time logs from a running service container via SSE.
// GET /api/v1/services/{serviceId}/logs/stream
func (h *ProjectHandler) HandleServiceLogsSSE(w http.ResponseWriter, r *http.Request) {
	serviceID := chi.URLParam(r, "serviceId")
	if serviceID == "" {
		res.HandleAPIError(w, apperr.NewBadRequest("Service ID is required."))
		return
	}

	ctx, cancel := context.WithCancel(r.Context())
	defer cancel()

	containerName := deployer.ServiceContainerName(serviceID)
	
	// Create a channel for logs
	logChan := make(chan string)

	// Start docker logs
	cmd := exec.CommandContext(ctx, "docker", "logs", "-f", "--tail", "100", containerName)
	
	stdout, err := cmd.StdoutPipe()
	if err != nil {
		res.HandleAPIError(w, apperr.NewInternal(err, "Failed to open log stream."))
		return
	}
	stderr, err := cmd.StderrPipe()
	if err != nil {
		res.HandleAPIError(w, apperr.NewInternal(err, "Failed to open log stream."))
		return
	}

	if err := cmd.Start(); err != nil {
		// Return immediate error if container doesn't exist or isn't running
		res.HandleAPIError(w, apperr.NewInternal(err, "Failed to stream logs. Container might be stopped or missing."))
		return
	}

	// Read from stdout
	go func() {
		scanner := bufio.NewScanner(stdout)
		for scanner.Scan() {
			select {
			case <-ctx.Done():
				return
			case logChan <- scanner.Text():
			}
		}
	}()

	// Read from stderr
	go func() {
		scanner := bufio.NewScanner(stderr)
		for scanner.Scan() {
			select {
			case <-ctx.Done():
				return
			case logChan <- scanner.Text():
			}
		}
	}()

	// Wait for process to exit
	go func() {
		cmd.Wait()
		select {
		case <-ctx.Done():
		case logChan <- "--- LOG STREAM ENDED ---":
		}
	}()

	// Set headers for SSE
	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-cache")
	w.Header().Set("Connection", "keep-alive")

	flusher, ok := w.(http.Flusher)
	if !ok {
		http.Error(w, "Streaming unsupported", http.StatusInternalServerError)
		return
	}

	// Send an initial connected message
	fmt.Fprintf(w, "data: %s\n\n", "Connected to log stream for "+containerName)
	flusher.Flush()

	for {
		select {
		case <-ctx.Done():
			return
		case msg := <-logChan:
			// Basic sanitization (replace newlines)
			safeMsg := strings.ReplaceAll(msg, "\n", "")
			fmt.Fprintf(w, "data: %s\n\n", safeMsg)
			flusher.Flush()
		}
	}
}

// ── Environment Variables ──

// HandleListEnvVars retrieves all environment variables for a project.
// GET /api/v1/projects/{projectId}/envs
func (h *ProjectHandler) HandleListEnvVars(w http.ResponseWriter, r *http.Request) {
	projectID := chi.URLParam(r, "projectId")
	if projectID == "" {
		res.HandleAPIError(w, apperr.NewBadRequest("Project ID is required."))
		return
	}

	claims := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)

	result, err := h.service.ListProjectEnvVars(r.Context(), claims.UserID, projectID)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "Environment variables retrieved successfully.", http.StatusOK, result)
}

// HandleCreateEnvVar creates a new environment variable.
// POST /api/v1/projects/{projectId}/envs
func (h *ProjectHandler) HandleCreateEnvVar(w http.ResponseWriter, r *http.Request) {
	projectID := chi.URLParam(r, "projectId")
	if projectID == "" {
		res.HandleAPIError(w, apperr.NewBadRequest("Project ID is required."))
		return
	}

	claims := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)

	r.Body = http.MaxBytesReader(w, r.Body, config.MaxRequestBodySize)
	var reqDto dtos.CreateEnvVarRequest
	if err := req.Decode(r, &reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest("Invalid request payload."))
		return
	}
	if err := validator.ValidateStruct(reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest(err.Error()))
		return
	}

	result, err := h.service.CreateProjectEnvVar(r.Context(), claims.UserID, projectID, reqDto)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "Environment variable created successfully.", http.StatusCreated, result)
}

// HandleDeleteEnvVar deletes an environment variable.
// DELETE /api/v1/projects/{projectId}/envs/{envId}
func (h *ProjectHandler) HandleDeleteEnvVar(w http.ResponseWriter, r *http.Request) {
	projectID := chi.URLParam(r, "projectId")
	envID := chi.URLParam(r, "envId")
	if projectID == "" || envID == "" {
		res.HandleAPIError(w, apperr.NewBadRequest("Project ID and Env ID are required."))
		return
	}

	claims := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)

	err := h.service.DeleteProjectEnvVar(r.Context(), claims.UserID, projectID, envID)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "Environment variable deleted successfully.", http.StatusOK, nil)
}

// ── Custom Domains Handlers ──

func (h *ProjectHandler) HandleListDomains(w http.ResponseWriter, r *http.Request) {
	claims := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)
	serviceID := chi.URLParam(r, "serviceId")

	domains, err := h.service.ListServiceDomains(r.Context(), claims.UserID, serviceID)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "Domains retrieved successfully.", http.StatusOK, map[string]interface{}{
		"domains": domains,
	})
}

func (h *ProjectHandler) HandleAddDomain(w http.ResponseWriter, r *http.Request) {
	claims := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)
	serviceID := chi.URLParam(r, "serviceId")

	var reqDto dtos.AddDomainRequest
	if err := req.Decode(r, &reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest("Invalid request body"))
		return
	}

	if err := validator.ValidateStruct(reqDto); err != nil {
		res.HandleAPIError(w, err)
		return
	}

	domain, err := h.service.AddServiceDomain(r.Context(), claims.UserID, serviceID, reqDto)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "Domain added successfully.", http.StatusCreated, map[string]interface{}{
		"domain": domain,
	})
}

func (h *ProjectHandler) HandleVerifyDomain(w http.ResponseWriter, r *http.Request) {
	claims := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)
	serviceID := chi.URLParam(r, "serviceId")
	domainID := chi.URLParam(r, "domainId")

	domain, err := h.service.VerifyServiceDomain(r.Context(), claims.UserID, serviceID, domainID)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "Domain verified successfully.", http.StatusOK, map[string]interface{}{
		"domain": domain,
	})
}

func (h *ProjectHandler) HandleDeleteDomain(w http.ResponseWriter, r *http.Request) {
	claims := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)
	serviceID := chi.URLParam(r, "serviceId")
	domainID := chi.URLParam(r, "domainId")

	err := h.service.DeleteServiceDomain(r.Context(), claims.UserID, serviceID, domainID)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "Domain deleted successfully.", http.StatusOK, nil)
}
