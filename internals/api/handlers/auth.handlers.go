package handlers

import (
	"net/http"
	"time"

	"github.com/ixismail/backend-deploify/internals/api/dtos"
	"github.com/ixismail/backend-deploify/internals/api/services"
	"github.com/ixismail/backend-deploify/internals/api/utils"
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
	loginResponse, refreshToken, err := h.service.Login(r.Context(), reqDto, userAgent, clientIp)
	if err != nil {
		res.HandleAPIError(w, err) 
		return
	}

	// Set Cookie
	cookie := http.Cookie{
		Name:     "refreshToken",
		Value:    refreshToken,
		Expires:  time.Now().Add(time.Hour * 24 * 7),
		HttpOnly: true,
		Secure:   true,
		SameSite: http.SameSiteStrictMode,
		Path:     "/",
	}
	http.SetCookie(w, &cookie)

	// Return Success Response
	res.JSON(w, "Login successful", http.StatusOK, loginResponse)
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

	// Read refresh token from HttpOnly cookie
	cookie, err := r.Cookie("refreshToken")
	if err != nil {
		res.HandleAPIError(w, apperr.NewUnauthorized("Refresh token not found."))
		return
	}

	// Refresh Access Token Business Logic
	newAccessToken, newRefreshToken, err := h.service.RefreshAccessToken(r.Context(), cookie.Value)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	// Set new refresh token cookie (rotation)
	http.SetCookie(w, &http.Cookie{
		Name:     "refreshToken",
		Value:    newRefreshToken,
		Expires:  time.Now().Add(time.Hour * 24 * 7),
		HttpOnly: true,
		Secure:   true,
		SameSite: http.SameSiteStrictMode,
		Path:     "/",
	})

	// Return new access token
	res.JSON(w, "Token refreshed successfully", http.StatusOK, map[string]string{
		"accessToken": newAccessToken,
	})
}


// HandleContinueWithGithub initiates the GitHub OAuth2 login flow.
// It generates a secure state token, sets it as an HTTP-only cookie, and 
// redirects the user to GitHub's authorization URL.
func (h *AuthHandler) HandleContinueWithGithub(w http.ResponseWriter, r *http.Request) {
	// Generate a random 32-character string to act as the OAuth state.
	// This helps prevent Cross-Site Request Forgery (CSRF) attacks.
	state := utils.GenerateToken(32)
	
	// Create a secure cookie to store the state token on the client's browser.
	http.SetCookie(w, &http.Cookie{
		Name:     "oauthState",
		Value:    state,
		Expires:  time.Now().Add(5 * time.Minute),
		HttpOnly: true,
		Secure:   h.service.Envs.Environment == "prod",
		SameSite: http.SameSiteLaxMode,
		Path:     "/",
	})

	// Get the GitHub authorization URL including the generated state token.
	url := h.service.GetGithubAuthURL(state)

	// Redirect the user's browser to the GitHub authorization page.
	http.Redirect(w, r, url, http.StatusTemporaryRedirect)
}

// HandleContinueWithGithubCallback handles the callback from GitHub after a successful authorization.
// It validates the OAuth state, exchanges the authorization code for an access token,
// retrieves user data, and establishes a user session by setting a session cookie.
func (h *AuthHandler) HandleContinueWithGithubCallback(w http.ResponseWriter, r *http.Request) {
	// Retrieve the state cookie that was set during the initial request.
	cookie, err := r.Cookie("oauthState")

	// Verify that the cookie exists and its value matches the 'state' query parameter returned by GitHub.
	// If they don't match, it might be a CSRF attack.
	if err != nil || r.URL.Query().Get("state") != cookie.Value {
		res.HandleAPIError(w, apperr.NewBadRequest("Invalid oauth state"))
		return
	}

	// Extract the authorization code returned by GitHub from the query parameters.
	code := r.URL.Query().Get("code")
	if code == "" {
		res.HandleAPIError(w, apperr.NewBadRequest("Code not provided"))
		return
	}

	// Capture the user agent and client IP for security and session tracking purposes.
	userAgent := r.UserAgent()
	clientIp := r.RemoteAddr
	
	// Delegate the core authentication logic (token exchange, user creation, session generation) to the service layer.
	sessionToken, err := h.service.ContinueWithGithub(r.Context(), code, userAgent, clientIp)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	// Set the newly generated session token as an HTTP-only cookie.
	// This cookie will be used to authenticate subsequent requests.
	http.SetCookie(w, &http.Cookie{
		Name:     "sessionToken",
		Value:    sessionToken,
		Expires:  time.Now().Add(7 * 24 * time.Hour), 
		HttpOnly: true,
		Secure:   h.service.Envs.Environment == "prod",
		SameSite: http.SameSiteLaxMode,
		Path:     "/",
	})

	http.Redirect(w, r, h.service.Envs.FrontendBaseUrl + "/dashboard", http.StatusSeeOther)
}

func (h *AuthHandler) HandleLogout(w http.ResponseWriter, r *http.Request) {

	// Read refresh token from HttpOnly cookie
	cookie, err := r.Cookie("refreshToken")
	if err != nil {
		res.HandleAPIError(w, apperr.NewUnauthorized("Refresh token not found."))
		return
	}

	// Logout Business Logic
	err = h.service.Logout(r.Context(), cookie.Value)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	// Clear the refresh token cookie
	http.SetCookie(w, &http.Cookie{
		Name:     "refreshToken",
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

	// Read refresh token from HttpOnly cookie
	cookie, err := r.Cookie("refreshToken")
	if err != nil {
		res.HandleAPIError(w, apperr.NewUnauthorized("Refresh token not found."))
		return
	}

	// Logout All Devices Business Logic
	err = h.service.LogoutAllDevices(r.Context(), cookie.Value)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	// Clear the refresh token cookie
	http.SetCookie(w, &http.Cookie{
		Name:     "refreshToken",
		Value:    "",
		MaxAge:   -1,
		HttpOnly: true,
		Secure:   true,
		SameSite: http.SameSiteStrictMode,
		Path:     "/",
	})

	res.JSON(w, "Logged out from all devices successfully", http.StatusOK, nil)
}