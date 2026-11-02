package router

import (
	"github.com/go-chi/chi/v5"
	"github.com/ixismail/backend-deploify/internals/api/handlers"
	middleware "github.com/ixismail/backend-deploify/internals/api/middlerware"
	"github.com/ixismail/backend-deploify/internals/config/env"
)

func ProjectRoutes(h *handlers.ProjectHandler, envs *env.Config) *chi.Mux {

	r := chi.NewRouter()

	// All project routes require authentication
	r.Group(func(r chi.Router) {
		r.Use(middleware.RequireAuth(envs))

		// Analyze a git URL (Step 1: auto-detection)
		r.Post("/analyze", h.HandleAnalyzeRepo)

		// Create project and trigger deployment (Step 2: user confirms & deploys)
		r.Post("/", h.HandleCreateProject)

		// List user's projects
		r.Get("/", h.HandleListProjects)

		// Get a specific project
		r.Get("/{projectId}", h.HandleGetProject)

		// Delete a specific project
		r.Delete("/{projectId}", h.HandleDeleteProject)

		// Update project name
		r.Patch("/{projectId}/name", h.HandleUpdateProjectName)

		// Update project slug
		r.Patch("/{projectId}/slug", h.HandleUpdateProjectSlug)

		// Update project description
		r.Patch("/{projectId}/description", h.HandleUpdateProjectDescription)

		// Toggle project favorite
		r.Patch("/{projectId}/favorite", h.HandleToggleProjectFavorite)

		// Environment Variables
		r.Get("/{projectId}/envs", h.HandleListEnvVars)
		r.Post("/{projectId}/envs", h.HandleCreateEnvVar)
		r.Delete("/{projectId}/envs/{envId}", h.HandleDeleteEnvVar)

		// Custom Domains
		r.Get("/services/{serviceId}/domains", h.HandleListDomains)
		r.Post("/services/{serviceId}/domains", h.HandleAddDomain)
		r.Post("/services/{serviceId}/domains/{domainId}/verify", h.HandleVerifyDomain)
		r.Delete("/services/{serviceId}/domains/{domainId}", h.HandleDeleteDomain)
	})

	return r
}

func DeploymentRoutes(h *handlers.ProjectHandler, envs *env.Config) *chi.Mux {

	r := chi.NewRouter()

	r.Group(func(r chi.Router) {
		r.Use(middleware.RequireAuth(envs))
		
		// List all deployments for the user
		r.Get("/", h.HandleListDeployments)

		// SSE stream for real-time deployment logs
		r.Get("/{deploymentId}/stream", h.HandleDeploymentSSE)

		// Get persisted logs for a completed deployment
		r.Get("/{deploymentId}/logs", h.HandleGetDeploymentLogs)
		
		// SSE stream for real-time service logs
		r.Get("/services/{serviceId}/logs/stream", h.HandleServiceLogsSSE)
	})

	return r
}
