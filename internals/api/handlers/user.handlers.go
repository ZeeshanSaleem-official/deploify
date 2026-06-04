package handlers

import (
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/ixismail/backend-deploify/internals/api/dtos"
	middleware "github.com/ixismail/backend-deploify/internals/api/middlerware"
	"github.com/ixismail/backend-deploify/internals/api/services"
	"github.com/ixismail/backend-deploify/internals/api/utils/apperr"
	"github.com/ixismail/backend-deploify/internals/api/utils/cloudinary"
	"github.com/ixismail/backend-deploify/internals/api/utils/jwt"
	"github.com/ixismail/backend-deploify/internals/api/utils/req"
	"github.com/ixismail/backend-deploify/internals/api/utils/res"
	"github.com/ixismail/backend-deploify/internals/api/utils/validator"
	"github.com/ixismail/backend-deploify/internals/config/env"
)

// AuthHandler manages the HTTP requests related to user authentication via Email and Password.
// It interfaces with the AuthService to perform the underlying business logic.
type UserHandler struct {
	service *services.UserService
	envs    *env.Config
}

// NewUserHandler creates a new instance of UserHandler.
func NewUserHandler(service *services.UserService, envs *env.Config) *UserHandler {
	return &UserHandler{
		service: service,
		envs:    envs,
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

func (h *UserHandler) HandleUpdateUserFullName(w http.ResponseWriter, r *http.Request) {
	claims, ok := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)
	if !ok || claims == nil {
		res.HandleAPIError(w, apperr.NewUnauthorized("Unauthorized"))
		return
	}

	// Decode Body to Struct & Validate Struct
	var reqDto dtos.UpdateFullNameRequest
	if err := req.Decode(r, &reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest("Invalid request payload."))
		return
	}
	if err := validator.ValidateStruct(reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest(err.Error()))
		return
	}

	user, err := h.service.UpdateUserFullName(r.Context(), claims.UserID, reqDto.FullName)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "Full name updated successfully", http.StatusOK, user)
}

func (h *UserHandler) HandleDeleteUser(w http.ResponseWriter, r *http.Request) {
	claims, ok := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)
	if !ok || claims == nil {
		res.HandleAPIError(w, apperr.NewUnauthorized("Unauthorized"))
		return
	}

	err := h.service.DeleteUser(r.Context(), claims.UserID)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	// Clear session cookie since account is deleted
	http.SetCookie(w, &http.Cookie{
		Name:     "session",
		Value:    "",
		Path:     "/",
		MaxAge:   -1,
		HttpOnly: true,
		Secure:   h.envs.Environment == "prod",
		Domain:   h.envs.CookieDomain,
		SameSite: http.SameSiteLaxMode,
	})

	res.JSON(w, "User account deleted successfully", http.StatusOK, nil)
}

func (h *UserHandler) HandleUpdateUserPassword(w http.ResponseWriter, r *http.Request) {
	claims, ok := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)
	if !ok || claims == nil {
		res.HandleAPIError(w, apperr.NewUnauthorized("Unauthorized"))
		return
	}

	// Decode Body to Struct & Validate Struct
	var reqDto dtos.UpdatePasswordRequest
	if err := req.Decode(r, &reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest("Invalid request payload."))
		return
	}
	if err := validator.ValidateStruct(reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest(err.Error()))
		return
	}

	err := h.service.UpdateUserPassword(r.Context(), claims.UserID, reqDto)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	// Clear session cookie since all sessions are deleted
	http.SetCookie(w, &http.Cookie{
		Name:     "session",
		Value:    "",
		Path:     "/",
		MaxAge:   -1,
		HttpOnly: true,
		Secure:   h.envs.Environment == "prod",
		Domain:   h.envs.CookieDomain,
		SameSite: http.SameSiteLaxMode,
	})

	res.JSON(w, "Password updated successfully. You have been logged out of all devices.", http.StatusOK, nil)
}

func (h *UserHandler) HandleUpdateUserAvatar(w http.ResponseWriter, r *http.Request) {
	claims, ok := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)
	if !ok || claims == nil {
		res.HandleAPIError(w, apperr.NewUnauthorized("Unauthorized"))
		return
	}

	// Limit request body to prevent abuse (MaxFileSize + overhead for multipart headers)
	r.Body = http.MaxBytesReader(w, r.Body, cloudinary.MaxFileSize+1024)

	// Parse multipart form
	if err := r.ParseMultipartForm(cloudinary.MaxFileSize); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest("File too large. Maximum size is 5MB."))
		return
	}
	defer r.MultipartForm.RemoveAll()

	file, header, err := r.FormFile("avatar")
	if err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest("Avatar file is required."))
		return
	}
	defer file.Close()

	// Validate file size
	if header.Size > cloudinary.MaxFileSize {
		res.HandleAPIError(w, apperr.NewBadRequest("File too large. Maximum size is 5MB."))
		return
	}

	// Detect MIME type from the file header
	mime := header.Header.Get("Content-Type")

	updatedUser, err := h.service.UpdateUserAvatar(r.Context(), claims.UserID, file, mime)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "Avatar updated successfully.", http.StatusOK, map[string]interface{}{
		"avatarUrl": updatedUser.AvatarUrl,
	})
}

// HandleDeleteUserOAuthConnection deletes an OAuth connection for the user
func (h *UserHandler) HandleDeleteUserOAuthConnection(w http.ResponseWriter, r *http.Request) {
	claims, ok := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)
	if !ok || claims == nil {
		res.HandleAPIError(w, apperr.NewUnauthorized("Unauthorized"))
		return
	}

	provider := chi.URLParam(r, "provider")
	if provider == "" {
		res.HandleAPIError(w, apperr.NewBadRequest("Provider is required."))
		return
	}

	err := h.service.DeleteUserOAuthConnection(r.Context(), claims.UserID, provider)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "OAuth connection deleted successfully.", http.StatusOK, nil)
}

func (h *UserHandler) HandleCreateFeedback(w http.ResponseWriter, r *http.Request) {
	claims, ok := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)
	if !ok || claims == nil {
		res.HandleAPIError(w, apperr.NewUnauthorized("Unauthorized"))
		return
	}

	var reqDto dtos.CreateFeedbackRequest
	if err := req.Decode(r, &reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest("Invalid request payload."))
		return
	}
	if err := validator.ValidateStruct(reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest(err.Error()))
		return
	}

	err := h.service.CreateFeedback(r.Context(), claims.UserID, reqDto)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "Feedback submitted successfully.", http.StatusCreated, nil)
}

func (h *UserHandler) HandleGetUserSessions(w http.ResponseWriter, r *http.Request) {
	claims, ok := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)
	if !ok || claims == nil {
		res.HandleAPIError(w, apperr.NewUnauthorized("Unauthorized"))
		return
	}

	sessions, err := h.service.GetUserSessions(r.Context(), claims.UserID, claims.RefreshToken)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "Sessions retrieved successfully.", http.StatusOK, sessions)
}

func (h *UserHandler) HandleDeleteUserSession(w http.ResponseWriter, r *http.Request) {
	claims, ok := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)
	if !ok || claims == nil {
		res.HandleAPIError(w, apperr.NewUnauthorized("Unauthorized"))
		return
	}

	sessionId := chi.URLParam(r, "id")
	if sessionId == "" {
		res.HandleAPIError(w, apperr.NewBadRequest("Session ID is required."))
		return
	}

	err := h.service.DeleteUserSession(r.Context(), claims.UserID, sessionId)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "Session deleted successfully.", http.StatusOK, nil)
}

func (h *UserHandler) HandleDeleteAllOtherUserSessions(w http.ResponseWriter, r *http.Request) {
	claims, ok := r.Context().Value(middleware.UserClaimsKey).(*jwt.UserSessionClaims)
	if !ok || claims == nil {
		res.HandleAPIError(w, apperr.NewUnauthorized("Unauthorized"))
		return
	}

	err := h.service.DeleteAllOtherUserSessions(r.Context(), claims.UserID, claims.RefreshToken)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "Other sessions deleted successfully.", http.StatusOK, nil)
}