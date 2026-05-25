package config

import (
	"github.com/ixismail/backend-deploify/internals/config/env"
	"golang.org/x/oauth2"
	"golang.org/x/oauth2/gitlab"
)

func NewGitlabOAuth(e *env.Config) *oauth2.Config {
	return &oauth2.Config{
		ClientID:     e.GitlabClientID,
		ClientSecret: e.GitlabClientSecret,
		RedirectURL:  e.GitlabOAuthRedirect,
		Scopes:       []string{"read_user", "read_api", "read_repository"},
		Endpoint:     gitlab.Endpoint,
	}
}
