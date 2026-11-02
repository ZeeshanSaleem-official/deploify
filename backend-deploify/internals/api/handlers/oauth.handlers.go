package handlers

import (
	"net/http"
	"time"

	"github.com/ixismail/backend-deploify/internals/api/services"
	"github.com/ixismail/backend-deploify/internals/api/utils"
	"github.com/ixismail/backend-deploify/internals/api/utils/apperr"
	"github.com/ixismail/backend-deploify/internals/api/utils/jwt"
	"github.com/ixismail/backend-deploify/internals/api/utils/res"
)

// OAuthHandler manages the HTTP requests related to user authentication.
// It interfaces with the OAuthService to perform the underlying business logic.
type OAuthHandler struct {
	service *services.OAuthService
}

// NewAuthHandler creates a new instance of AuthHandler with the provided AuthService.
func NewOAuthHandler(service *services.OAuthService) *OAuthHandler {
	return &OAuthHandler{
		service: service,
	}
}

// HandleContinueWithGithub initiates the GitHub OAuth2 login flow.
// It generates a secure state token, sets it as an HTTP-only cookie, and 
// redirects the user to GitHub's authorization URL.
func (h *OAuthHandler) HandleContinueWithGithub(w http.ResponseWriter, r *http.Request) {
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
		Domain:   h.service.Envs.CookieDomain,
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
func (h *OAuthHandler) HandleContinueWithGithubCallback(w http.ResponseWriter, r *http.Request) {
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
	
	// Check if user is already logged in
	var currentUserId string
	sessionCookie, errCookie := r.Cookie("session")
	if errCookie == nil {
		claims, errClaims := jwt.ValidateSessionToken(sessionCookie.Value, h.service.Envs)
		if errClaims == nil {
			currentUserId = claims.UserID
		}
	}

	// Delegate the core authentication logic (token exchange, user creation, session generation) to the service layer.
	sessionToken, err := h.service.ContinueWithGithub(r.Context(), code, userAgent, clientIp, currentUserId)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	// Set the newly generated session token as an HTTP-only cookie.
	// This cookie will be used to authenticate subsequent requests.
	http.SetCookie(w, &http.Cookie{
		Name:     "session",
		Value:    sessionToken,
		Expires:  time.Now().Add(7 * 24 * time.Hour), 
		HttpOnly: true,
		Secure:   h.service.Envs.Environment == "prod",
		Domain:   h.service.Envs.CookieDomain,
		SameSite: http.SameSiteLaxMode,
		Path:     "/",
	})

	// Redirect to the user's dashboard based on their user ID
	http.Redirect(w, r, h.service.Envs.FrontendBaseUrl + "/dashboard", http.StatusSeeOther)
}

// HandleGetGithubRepos fetches and returns the user's connected GitHub repositories.
func (h *OAuthHandler) HandleGetGithubRepos(w http.ResponseWriter, r *http.Request) {
	// Extract user ID from session
	var currentUserId string
	sessionCookie, errCookie := r.Cookie("session")
	if errCookie != nil {
		res.HandleAPIError(w, apperr.NewUnauthorized("Unauthorized"))
		return
	}
	
	claims, errClaims := jwt.ValidateSessionToken(sessionCookie.Value, h.service.Envs)
	if errClaims != nil {
		res.HandleAPIError(w, apperr.NewUnauthorized("Unauthorized"))
		return
	}
	currentUserId = claims.UserID

	provider := r.URL.Query().Get("provider")
	if provider == "" {
		provider = "github" // default for backward compatibility
	}

	repos, err := h.service.FetchProviderRepos(r.Context(), currentUserId, provider)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	res.JSON(w, "Successfully fetched repositories", http.StatusOK, repos)
}

// HandleContinueWithGitlab initiates the GitLab OAuth2 login flow.
// It generates a secure state token, sets it as an HTTP-only cookie, and redirects the user
// to GitLab's authorization URL.
func (h *OAuthHandler) HandleContinueWithGitlab(w http.ResponseWriter, r *http.Request) {
	// Generate a random 32-character string to act as the OAuth state.
	state := utils.GenerateToken(32)

	// Create a secure cookie to store the state token.
	http.SetCookie(w, &http.Cookie{
		Name:     "oauthState",
		Value:    state,
		Expires:  time.Now().Add(5 * time.Minute),
		HttpOnly: true,
		Secure:   h.service.Envs.Environment == "prod",
		Domain:   h.service.Envs.CookieDomain,
		SameSite: http.SameSiteLaxMode,
		Path:     "/",
	})

	// Get the GitLab authorization URL including the generated state token.
	url := h.service.GetGitlabAuthURL(state)

	// Redirect the user's browser to the GitLab authorization page.
	http.Redirect(w, r, url, http.StatusTemporaryRedirect)
}

// HandleContinueWithGitlabCallback handles the callback from GitLab after a successful authorization.
// It validates the OAuth state, exchanges the authorization code for an access token,
// retrieves user data, and establishes a user session by setting a session cookie.
func (h *OAuthHandler) HandleContinueWithGitlabCallback(w http.ResponseWriter, r *http.Request) {
	// Retrieve the state cookie that was set during the initial request.
	cookie, err := r.Cookie("oauthState")

	// Verify that the cookie exists and its value matches the 'state' query parameter returned by GitLab.
	if err != nil || r.URL.Query().Get("state") != cookie.Value {
		res.HandleAPIError(w, apperr.NewBadRequest("Invalid oauth state"))
		return
	}

	// Extract the authorization code returned by GitLab from the query parameters.
	code := r.URL.Query().Get("code")
	if code == "" {
		res.HandleAPIError(w, apperr.NewBadRequest("Code not provided"))
		return
	}

	// Capture the user agent and client IP.
	userAgent := r.UserAgent()
	clientIp := r.RemoteAddr

	// Check if user is already logged in
	var currentUserId string
	sessionCookie, errCookie := r.Cookie("session")
	if errCookie == nil {
		claims, errClaims := jwt.ValidateSessionToken(sessionCookie.Value, h.service.Envs)
		if errClaims == nil {
			currentUserId = claims.UserID
		}
	}

	// Delegate the authentication logic to the service layer.
	sessionToken, err := h.service.ContinueWithGitlab(r.Context(), code, userAgent, clientIp, currentUserId)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	// Set the newly generated session token as an HTTP-only cookie.
	http.SetCookie(w, &http.Cookie{
		Name:     "session",
		Value:    sessionToken,
		Expires:  time.Now().Add(7 * 24 * time.Hour),
		HttpOnly: true,
		Secure:   h.service.Envs.Environment == "prod",
		Domain:   h.service.Envs.CookieDomain,
		SameSite: http.SameSiteLaxMode,
		Path:     "/",
	})

	http.Redirect(w, r, h.service.Envs.FrontendBaseUrl+"/dashboard", http.StatusSeeOther)
}

// HandleContinueWithBitbucket initiates the Bitbucket OAuth2 login flow.
// It generates a secure state token, sets it as an HTTP-only cookie, and redirects the user
// to Bitbucket's authorization URL.
func (h *OAuthHandler) HandleContinueWithBitbucket(w http.ResponseWriter, r *http.Request) {
	// Generate a random 32-character string to act as the OAuth state.
	state := utils.GenerateToken(32)

	// Create a secure cookie to store the state token.
	http.SetCookie(w, &http.Cookie{
		Name:     "oauthState",
		Value:    state,
		Expires:  time.Now().Add(5 * time.Minute),
		HttpOnly: true,
		Secure:   h.service.Envs.Environment == "prod",
		Domain:   h.service.Envs.CookieDomain,
		SameSite: http.SameSiteLaxMode,
		Path:     "/",
	})

	// Get the Bitbucket authorization URL including the generated state token.
	url := h.service.GetBitbucketAuthURL(state)

	// Redirect the user's browser to the Bitbucket authorization page.
	http.Redirect(w, r, url, http.StatusTemporaryRedirect)
}

// HandleContinueWithBitbucketCallback handles the callback from Bitbucket after a successful authorization.
// It validates the OAuth state, exchanges the authorization code for an access token,
// retrieves user data, and establishes a user session by setting a session cookie.
func (h *OAuthHandler) HandleContinueWithBitbucketCallback(w http.ResponseWriter, r *http.Request) {
	// Retrieve the state cookie that was set during the initial request.
	cookie, err := r.Cookie("oauthState")

	// Verify that the cookie exists and its value matches the 'state' query parameter returned by Bitbucket.
	if err != nil || r.URL.Query().Get("state") != cookie.Value {
		res.HandleAPIError(w, apperr.NewBadRequest("Invalid oauth state"))
		return
	}

	// Extract the authorization code returned by Bitbucket from the query parameters.
	code := r.URL.Query().Get("code")
	if code == "" {
		res.HandleAPIError(w, apperr.NewBadRequest("Code not provided"))
		return
	}

	// Capture the user agent and client IP.
	userAgent := r.UserAgent()
	clientIp := r.RemoteAddr

	// Check if user is already logged in
	var currentUserId string
	sessionCookie, errCookie := r.Cookie("session")
	if errCookie == nil {
		claims, errClaims := jwt.ValidateSessionToken(sessionCookie.Value, h.service.Envs)
		if errClaims == nil {
			currentUserId = claims.UserID
		}
	}

	// Delegate the authentication logic to the service layer.
	sessionToken, err := h.service.ContinueWithBitbucket(r.Context(), code, userAgent, clientIp, currentUserId)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

	// Set the newly generated session token as an HTTP-only cookie.
	http.SetCookie(w, &http.Cookie{
		Name:     "session",
		Value:    sessionToken,
		Expires:  time.Now().Add(7 * 24 * time.Hour),
		HttpOnly: true,
		Secure:   h.service.Envs.Environment == "prod",
		Domain:   h.service.Envs.CookieDomain,
		SameSite: http.SameSiteLaxMode,
		Path:     "/",
	})

	http.Redirect(w, r, h.service.Envs.FrontendBaseUrl+"/dashboard", http.StatusSeeOther)
}