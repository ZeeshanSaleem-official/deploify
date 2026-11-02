package config

import (
	"github.com/ixismail/backend-deploify/internals/config/env"
	"golang.org/x/oauth2"
	"golang.org/x/oauth2/bitbucket"
)

func NewBitbucketOAuth(e *env.Config) *oauth2.Config {
	return &oauth2.Config{
		ClientID:     e.BitbucketClientID,
		ClientSecret: e.BitbucketClientSecret,
		RedirectURL:  e.BitbucketOAuthRedirect,
		Scopes:       []string{"account", "email", "repository"},
		Endpoint:     bitbucket.Endpoint,
	}
}
