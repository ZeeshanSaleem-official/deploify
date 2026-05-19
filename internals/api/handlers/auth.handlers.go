package handlers

import (
	"net/http"
	"time"

	"github.com/ixismail/backend-deploify/internals/api/services"
	"github.com/ixismail/backend-deploify/internals/api/utils"
	"github.com/ixismail/backend-deploify/internals/api/utils/apperr"
	"github.com/ixismail/backend-deploify/internals/api/utils/res"
)

type AuthHandler struct {
	service *services.AuthService
}

func NewAuthHandler(service *services.AuthService) *AuthHandler {
	return &AuthHandler{
		service: service,
	}
}

func (h *AuthHandler) HandleContinueWithGithub(w http.ResponseWriter, r *http.Request) {
	state := utils.GenerateToken(32)
	
	http.SetCookie(w, &http.Cookie{
		Name:     "oauthState",
		Value:    state,
		Expires:  time.Now().Add(5 * time.Minute),
		HttpOnly: true,
		Secure:   h.service.Envs.Environment == "prod",
		SameSite: http.SameSiteLaxMode,
		Path:     "/",
	})

	url := h.service.GetGithubAuthURL(state)
	http.Redirect(w, r, url, http.StatusTemporaryRedirect)
}

func (h *AuthHandler) HandleContinueWithGithubCallback(w http.ResponseWriter, r *http.Request) {
	cookie, err := r.Cookie("oauthState")
	if err != nil || r.URL.Query().Get("state") != cookie.Value {
		res.HandleAPIError(w, apperr.NewBadRequest("Invalid oauth state"))
		return
	}

	code := r.URL.Query().Get("code")
	if code == "" {
		res.HandleAPIError(w, apperr.NewBadRequest("Code not provided"))
		return
	}

	userAgent := r.UserAgent()
	clientIp := r.RemoteAddr
	
	sessionToken, err := h.service.ContinueWithGithub(r.Context(), code, userAgent, clientIp)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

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

func (h *AuthHandler) HandleContinueWithGitlab(w http.ResponseWriter, r *http.Request) {
	state := utils.GenerateToken(32)
	
	http.SetCookie(w, &http.Cookie{
		Name:     "oauthState",
		Value:    state,
		Expires:  time.Now().Add(5 * time.Minute),
		HttpOnly: true,
		Secure:   h.service.Envs.Environment == "prod",
		SameSite: http.SameSiteLaxMode,
		Path:     "/",
	})

	url := h.service.GetGitlabAuthURL(state)
	http.Redirect(w, r, url, http.StatusTemporaryRedirect)
}

func (h *AuthHandler) HandleContinueWithGitlabCallback(w http.ResponseWriter, r *http.Request) {
	cookie, err := r.Cookie("oauthState")
	if err != nil || r.URL.Query().Get("state") != cookie.Value {
		res.HandleAPIError(w, apperr.NewBadRequest("Invalid oauth state"))
		return
	}

	code := r.URL.Query().Get("code")
	if code == "" {
		res.HandleAPIError(w, apperr.NewBadRequest("Code not provided"))
		return
	}

	userAgent := r.UserAgent()
	clientIp := r.RemoteAddr
	
	sessionToken, err := h.service.ContinueWithGitlab(r.Context(), code, userAgent, clientIp)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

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

func (h *AuthHandler) HandleContinueWithBitbucket(w http.ResponseWriter, r *http.Request) {
	state := utils.GenerateToken(32)
	
	http.SetCookie(w, &http.Cookie{
		Name:     "oauthState",
		Value:    state,
		Expires:  time.Now().Add(5 * time.Minute),
		HttpOnly: true,
		Secure:   h.service.Envs.Environment == "prod",
		SameSite: http.SameSiteLaxMode,
		Path:     "/",
	})

	url := h.service.GetBitbucketAuthURL(state)
	http.Redirect(w, r, url, http.StatusTemporaryRedirect)
}

func (h *AuthHandler) HandleContinueWithBitbucketCallback(w http.ResponseWriter, r *http.Request) {
	cookie, err := r.Cookie("oauthState")
	if err != nil || r.URL.Query().Get("state") != cookie.Value {
		res.HandleAPIError(w, apperr.NewBadRequest("Invalid oauth state"))
		return
	}

	code := r.URL.Query().Get("code")
	if code == "" {
		res.HandleAPIError(w, apperr.NewBadRequest("Code not provided"))
		return
	}

	userAgent := r.UserAgent()
	clientIp := r.RemoteAddr
	
	sessionToken, err := h.service.ContinueWithBitbucket(r.Context(), code, userAgent, clientIp)
	if err != nil {
		res.HandleAPIError(w, err)
		return
	}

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