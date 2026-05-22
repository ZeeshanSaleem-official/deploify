package router

import (
	"github.com/go-chi/chi/v5"
	"github.com/ixismail/backend-deploify/internals/api/handlers"
)

func AuthRoutes(h *handlers.AuthHandler) *chi.Mux {

	r := chi.NewRouter()

	// POST ROUTES
	r.Post("/register", h.HandleRegister)
	r.Post("/login", h.HandleLogin)
	r.Post("/refresh", h.HandleRefreshToken)
	r.Post("/logout", h.HandleLogout)
	r.Post("/logout-all-devices", h.HandleLogoutAllDevices)
	r.Post("/verify-email", h.HandleVerifyEmail)
	r.Post("/reset-password", h.HandleResetPassword)
	r.Post("/request-password-reset", h.HandleRequestPasswordReset)

	// GET ROUTES
	r.Get("/users/{id}", h.HandleGetUserById)

	return r
}

