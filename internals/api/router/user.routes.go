package router

import (
	"github.com/go-chi/chi/v5"
	"github.com/ixismail/backend-deploify/internals/api/handlers"
)

func UserRoutes(h *handlers.UserHandler) *chi.Mux {

	r := chi.NewRouter()

	r.Get("/user/{id}", h.HandleGetUserById)

	return r
}

