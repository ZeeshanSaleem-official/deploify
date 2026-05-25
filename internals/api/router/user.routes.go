package router

import (
	"github.com/go-chi/chi/v5"
	"github.com/ixismail/backend-deploify/internals/api/handlers"
	middleware "github.com/ixismail/backend-deploify/internals/api/middlerware"
	"github.com/ixismail/backend-deploify/internals/config/env"
)

func UserRoutes(h *handlers.UserHandler, envs *env.Config) *chi.Mux {

	r := chi.NewRouter()

	// Apply the middleware specifically to this route
	r.With(middleware.RequireAuth(envs)).Get("/get-by-id/{id}", h.HandleGetUserById)
	r.With(middleware.RequireAuth(envs)).Get("/me/dashboard", h.HandleGetUserDashboardData)

	return r
}

