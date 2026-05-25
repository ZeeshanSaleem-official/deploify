package handlers

import (
	"net/http"

	"github.com/go-chi/chi/v5"
	middleware "github.com/ixismail/backend-deploify/internals/api/middlerware"
	"github.com/ixismail/backend-deploify/internals/api/services"
	"github.com/ixismail/backend-deploify/internals/api/utils/apperr"
	"github.com/ixismail/backend-deploify/internals/api/utils/jwt"
	"github.com/ixismail/backend-deploify/internals/api/utils/res"
)

// AuthHandler manages the HTTP requests related to user authentication via Email and Password.
// It interfaces with the AuthService to perform the underlying business logic.
type UserHandler struct {
	service *services.UserService
}

// NewAuthHandler creates a new instance of AuthHandler with the provided AuthService.
func NewUserHandler(service *services.UserService) *UserHandler {
	return &UserHandler{
		service: service,
	}
}


func (h *UserHandler) HandleGetUserById(w http.ResponseWriter, r *http.Request) {
	// We use chi.URLParam to get the 'id' parameter from the URL path.
	id := chi.URLParam(r, "id")
	if id == "" {
		res.HandleAPIError(w, apperr.NewBadRequest("User ID is required."))
		return
	}

	user, err := h.service.GetUserById(r.Context(), id)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "User retrieved successfully", http.StatusOK, user)
}

func (h *UserHandler) HandleGetUserDashboardData(w http.ResponseWriter, r *http.Request) {
	claims, ok := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)
	if !ok || claims == nil {
		res.HandleAPIError(w, apperr.NewUnauthorized("Unauthorized"))
		return
	}

	data, err := h.service.GetUserDashboardData(r.Context(), claims.UserID)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "Dashboard data retrieved successfully", http.StatusOK, data)
}