package router

import (
	"github.com/go-chi/chi/v5"
	"github.com/ixismail/backend-deploify/internals/api/handlers"
	middleware "github.com/ixismail/backend-deploify/internals/api/middlerware"
	"github.com/ixismail/backend-deploify/internals/config/env"
)

func UserDbRoutes(h *handlers.UserDbHandler, envs *env.Config) chi.Router {
	r := chi.NewRouter()

	r.Use(middleware.RequireAuth(envs))

	r.Post("/", h.HandleProvisionDatabase)
	r.Get("/", h.HandleGetUserDatabases)
	r.Delete("/{id}", h.HandleDeleteDatabase)

	return r
}