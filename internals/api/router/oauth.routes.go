package router

import (
	"github.com/go-chi/chi/v5"
	"github.com/ixismail/backend-deploify/internals/api/handlers"
)

func OauthRoutes(h *handlers.OAuthHandler) *chi.Mux {

	r := chi.NewRouter()

	r.Get("/github", h.HandleContinueWithGithub)
	r.Get("/github/callback", h.HandleContinueWithGithubCallback)
	r.Get("/github/repos", h.HandleGetGithubRepos)

	r.Get("/gitlab", h.HandleContinueWithGitlab)
	r.Get("/gitlab/callback", h.HandleContinueWithGitlabCallback)

	r.Get("/bitbucket", h.HandleContinueWithBitbucket)
	r.Get("/bitbucket/callback", h.HandleContinueWithBitbucketCallback)

	return r
}