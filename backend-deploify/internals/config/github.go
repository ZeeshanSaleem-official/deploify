package config

import (
	"github.com/ixismail/backend-deploify/internals/config/env"
	"golang.org/x/oauth2"
	"golang.org/x/oauth2/github"
)

func NewGithubOAuth(e *env.Config) *oauth2.Config {
	return &oauth2.Config{
		ClientID:     e.GithubClientID,
		ClientSecret: e.GithubClientSecret,
		RedirectURL:  e.GithubOAuthRedirect,
		Scopes:       []string{"read:user", "user:email", "repo"},
		Endpoint:     github.Endpoint,
	}
}
