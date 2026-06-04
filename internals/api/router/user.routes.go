package router

import (
	"github.com/go-chi/chi/v5"
	"github.com/ixismail/backend-deploify/internals/api/handlers"
	middleware "github.com/ixismail/backend-deploify/internals/api/middlerware"
	"github.com/ixismail/backend-deploify/internals/config/env"
)

func UserRoutes(h *handlers.UserHandler, envs *env.Config) *chi.Mux {

	r := chi.NewRouter()

	// Protected routes
	r.Group(func(r chi.Router) {
		r.Use(middleware.RequireAuth(envs))
		
		r.Get("/get-by-id/{id}", h.HandleGetUserById)
		r.Get("/me/dashboard", h.HandleGetUserDashboardData)
		r.Patch("/me/full-name", h.HandleUpdateUserFullName)
		r.Patch("/me/password", h.HandleUpdateUserPassword)
		r.Patch("/me/avatar", h.HandleUpdateUserAvatar)
		r.Delete("/me", h.HandleDeleteUser)
		r.Delete("/me/oauth/{provider}", h.HandleDeleteUserOAuthConnection)
		r.Post("/me/feedback", h.HandleCreateFeedback)

		r.Get("/me/sessions", h.HandleGetUserSessions)
		r.Delete("/me/sessions/{id}", h.HandleDeleteUserSession)
		r.Delete("/me/sessions", h.HandleDeleteAllOtherUserSessions)
	})

	return r
}

