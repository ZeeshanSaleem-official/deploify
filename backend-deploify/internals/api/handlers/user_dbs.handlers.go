package handlers

import (
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	middleware "github.com/ixismail/backend-deploify/internals/api/middlerware"
	"github.com/ixismail/backend-deploify/internals/api/services"
	"github.com/ixismail/backend-deploify/internals/api/utils/apperr"
	"github.com/ixismail/backend-deploify/internals/api/utils/jwt"
	"github.com/ixismail/backend-deploify/internals/api/utils/req"
	"github.com/ixismail/backend-deploify/internals/api/utils/res"
	"github.com/ixismail/backend-deploify/internals/api/utils/validator"
	"github.com/ixismail/backend-deploify/internals/config"
)

type UserDbHandler struct {
	service *services.UserDbService
}

func NewUserDbHandler(service *services.UserDbService) *UserDbHandler {
	return &UserDbHandler{
		service: service,
	}
}

// HandleProvisionDatabase provisions a new database for the user.
// POST /api/v1/user-databases
func (h *UserDbHandler) HandleProvisionDatabase(w http.ResponseWriter, r *http.Request) {
	r.Body = http.MaxBytesReader(w, r.Body, config.MaxRequestBodySize)

	claims := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)

	var reqDto services.CreateUserDatabaseReq
	if err := req.Decode(r, &reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest("Invalid request payload."))
		return
	}
	if err := validator.ValidateStruct(reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest(err.Error()))
		return
	}

	userID, err := uuid.Parse(claims.UserID)
	if err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest("Invalid user ID."))
		return
	}

	result, err := h.service.ProvisionDatabase(r.Context(), userID, reqDto)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "Database provisioned successfully.", http.StatusCreated, result)
}

// HandleGetUserDatabases gets all databases for the user.
// GET /api/v1/user-databases
func (h *UserDbHandler) HandleGetUserDatabases(w http.ResponseWriter, r *http.Request) {
	claims := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)

	userID, err := uuid.Parse(claims.UserID)
	if err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest("Invalid user ID."))
		return
	}

	result, err := h.service.GetUserDatabases(r.Context(), userID)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "Databases retrieved successfully.", http.StatusOK, result)
}

// HandleDeleteDatabase deletes a specific database for the user.
// DELETE /api/v1/user-databases/{id}
func (h *UserDbHandler) HandleDeleteDatabase(w http.ResponseWriter, r *http.Request) {
	claims := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)
	
	userID, err := uuid.Parse(claims.UserID)
	if err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest("Invalid user ID."))
		return
	}

	dbIDStr := chi.URLParam(r, "id")
	dbID, err := uuid.Parse(dbIDStr)
	if err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest("Invalid database ID."))
		return
	}

	err = h.service.DeleteDatabase(r.Context(), userID, dbID)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "Database deleted successfully.", http.StatusOK, nil)
}