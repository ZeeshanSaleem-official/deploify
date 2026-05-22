package handlers

import (
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"

	"github.com/ixismail/backend-deploify/internals/api/dtos"
	"github.com/ixismail/backend-deploify/internals/api/services"
	"github.com/ixismail/backend-deploify/internals/api/utils/apperr"
	"github.com/ixismail/backend-deploify/internals/api/utils/req"
	"github.com/ixismail/backend-deploify/internals/api/utils/res"
	"github.com/ixismail/backend-deploify/internals/api/utils/validator"
	"github.com/ixismail/backend-deploify/internals/config"
)

// AuthHandler manages the HTTP requests related to user authentication.
// It interfaces with the AuthService to perform the underlying business logic.
type AuthHandler struct {
	service *services.AuthService
}

// NewAuthHandler creates a new instance of AuthHandler with the provided AuthService.
func NewAuthHandler(service *services.AuthService) *AuthHandler {
	return &AuthHandler{
		service: service,
	}
}

func (h *AuthHandler) HandleRegister(w http.ResponseWriter, r *http.Request) {
	
	// Check Max Body Size
	r.Body = http.MaxBytesReader(w, r.Body, config.MaxRequestBodySize)
	
	// Decode Body to Struct & Validate Struct
	var reqDto dtos.RegisterRequest
	if err := req.Decode(r, &reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest("Invalid request payload."))
		return
	}
	if err := validator.ValidateStruct(reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest(err.Error()))
		return
	}

	// Register User Business Logic
	userResponseDTO, err := h.service.Register(r.Context(), reqDto)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	// Return Success Response
	res.JSON(w, "User created successfully. Please check your email.", http.StatusCreated, userResponseDTO)
}

func (h *AuthHandler) HandleVerifyEmail(w http.ResponseWriter, r *http.Request) {
	
	// Check Max Body Size
	r.Body = http.MaxBytesReader(w, r.Body, config.MaxRequestBodySize)
	
	// Decode Body to Struct & Validate Struct
	var reqDto dtos.VerifyEmailRequest
	if err := req.Decode(r, &reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest("Invalid request payload."))
		return
	}
	if err := validator.ValidateStruct(reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest(err.Error()))
		return
	}

	// Verify Email Business Logic
	err := h.service.VerifyEmail(r.Context(), reqDto)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	// Return Success Response
	res.JSON(w, "Email verified successfully", http.StatusOK, nil)
}

func (h *AuthHandler) HandleLogin(w http.ResponseWriter, r *http.Request) {
	
	// Check Max Body Size
	r.Body = http.MaxBytesReader(w, r.Body, config.MaxRequestBodySize)
	
	// Decode Body to Struct & Validate Struct
	var reqDto dtos.LoginRequest
	if err := req.Decode(r, &reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest("Invalid request payload."))
		return
	}
	if err := validator.ValidateStruct(reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest(err.Error()))
		return
	}

	// Extract client metadata for session tracking
	userAgent := r.UserAgent()
	clientIp := r.Header.Get("X-Forwarded-For")
	if clientIp == "" { clientIp = r.RemoteAddr }

	// Login User Business Logic
	sessionToken, userId, err := h.service.Login(r.Context(), reqDto, userAgent, clientIp)
	if err != nil {
		res.HandleAPIError(w, err) 
		return
	}

	// Set Cookie
	cookie := http.Cookie{
		Name:     "session",
		Value:    sessionToken,
		Expires:  time.Now().Add(7 * 24 * time.Hour),
		HttpOnly: true,
		Secure:   true,
		SameSite: http.SameSiteStrictMode,
		Path:     "/",
	}
	http.SetCookie(w, &cookie)

	// Return Success Response
	res.JSON(w, "Login successful", http.StatusOK, userId)
}

func (h *AuthHandler) HandleRequestPasswordReset(w http.ResponseWriter, r *http.Request) {
	
	// Check Max Body Size
	r.Body = http.MaxBytesReader(w, r.Body, config.MaxRequestBodySize)
	
	// Decode Body to Struct & Validate Struct
	var reqDto dtos.RequestPassResetRequest
	if err := req.Decode(r, &reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest("Invalid request payload."))
		return
	}
	if err := validator.ValidateStruct(reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest(err.Error()))
		return
	}

	// Request Password Reset Business Logic
	err := h.service.RequestPasswordReset(r.Context(), reqDto)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	// Return Success Response
	res.JSON(w, "Password reset link sent to your email", http.StatusOK, nil)
}

func (h *AuthHandler) HandleResetPassword(w http.ResponseWriter, r *http.Request) {
	
	// Check Max Body Size
	r.Body = http.MaxBytesReader(w, r.Body, config.MaxRequestBodySize)
	
	// Decode Body to Struct & Validate Struct
	var reqDto dtos.ResetPasswordRequest
	if err := req.Decode(r, &reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest("Invalid request payload."))
		return
	}
	if err := validator.ValidateStruct(reqDto); err != nil {
		res.HandleAPIError(w, apperr.NewBadRequest(err.Error()))
		return
	}

	// Reset Password Business Logic
	err := h.service.ResetPassword(r.Context(), reqDto)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	// Return Success Response
	res.JSON(w, "Password has been reset successfully.", http.StatusOK, nil)
}

func (h *AuthHandler) HandleRefreshToken(w http.ResponseWriter, r *http.Request) {

	// Read session from HttpOnly cookie
	cookie, err := r.Cookie("session")
	if err != nil {
		res.HandleAPIError(w, apperr.NewUnauthorized("Session cookie not found."))
		return
	}

	// Refresh Access Token Business Logic
	newSessionToken, err := h.service.RefreshAccessToken(r.Context(), cookie.Value)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	// Set new session cookie
	http.SetCookie(w, &http.Cookie{
		Name:     "session",
		Value:    newSessionToken,
		Expires:  time.Now().Add(time.Hour * 24 * 7),
		HttpOnly: true,
		Secure:   true,
		SameSite: http.SameSiteStrictMode,
		Path:     "/",
	})

	res.JSON(w, "Token refreshed successfully", http.StatusOK, nil)
}

func (h *AuthHandler) HandleLogout(w http.ResponseWriter, r *http.Request) {

	// Read session from HttpOnly cookie
	cookie, err := r.Cookie("session")
	if err != nil {
		res.HandleAPIError(w, apperr.NewUnauthorized("Session cookie not found."))
		return
	}

	// Logout Business Logic
	err = h.service.Logout(r.Context(), cookie.Value)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	// Clear the session cookie
	http.SetCookie(w, &http.Cookie{
		Name:     "session",
		Value:    "",
		MaxAge:   -1,
		HttpOnly: true,
		Secure:   true,
		SameSite: http.SameSiteStrictMode,
		Path:     "/",
	})

	res.JSON(w, "Logged out successfully", http.StatusOK, nil)
}

func (h *AuthHandler) HandleLogoutAllDevices(w http.ResponseWriter, r *http.Request) {

	// Read session from HttpOnly cookie
	cookie, err := r.Cookie("session")
	if err != nil {
		res.HandleAPIError(w, apperr.NewUnauthorized("Session cookie not found."))
		return
	}

	// Logout All Devices Business Logic
	err = h.service.LogoutAllDevices(r.Context(), cookie.Value)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	// Clear the session cookie
	http.SetCookie(w, &http.Cookie{
		Name:     "session",
		Value:    "",
		MaxAge:   -1,
		HttpOnly: true,
		Secure:   true,
		SameSite: http.SameSiteStrictMode,
		Path:     "/",
	})

	res.JSON(w, "Logged out from all devices successfully", http.StatusOK, nil)
}

func (h *AuthHandler) HandleGetUserById(w http.ResponseWriter, r *http.Request) {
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