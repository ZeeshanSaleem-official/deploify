package router

import (
	"github.com/go-chi/chi/v5"
	"github.com/ixismail/backend-deploify/internals/api/handlers"
	middleware "github.com/ixismail/backend-deploify/internals/api/middlerware"
	"github.com/ixismail/backend-deploify/internals/config/env"
)

func AuthRoutes(h *handlers.AuthHandler, envs *env.Config) *chi.Mux {

	r := chi.NewRouter()

	// POST ROUTES
	r.Post("/register", h.HandleRegister)
	r.Post("/login", h.HandleLogin)
	r.Post("/verify-email", h.HandleVerifyEmail)
	r.Post("/reset-password", h.HandleResetPassword)
	r.Post("/request-password-reset", h.HandleRequestPasswordReset)
	
	// GET ROUTES
	r.Get("/refresh", h.HandleRefreshToken)
	
	// PROTECTED ROUTES
	r.Group(func(r chi.Router) {
		r.Use(middleware.RequireAuth(envs))
		r.Get("/logout", h.HandleLogout)
		r.Get("/logout-all-devices", h.HandleLogoutAllDevices)
	})

	return r
}

