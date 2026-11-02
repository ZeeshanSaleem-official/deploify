package middleware

import (
	"context"
	"net/http"

	"github.com/ixismail/backend-deploify/internals/api/utils/apperr"
	"github.com/ixismail/backend-deploify/internals/api/utils/jwt"
	"github.com/ixismail/backend-deploify/internals/api/utils/res"
	"github.com/ixismail/backend-deploify/internals/config/env"
)

type contextKey string

const UserClaimsKey contextKey = "userClaims"

func RequireAuth(envs *env.Config) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			cookie, err := r.Cookie("session")
			if err != nil {
				res.HandleAPIError(w, apperr.NewUnauthorized("Authentication required. Session cookie not found."))
				return
			}

			claims, err := jwt.ValidateSessionToken(cookie.Value, envs)
			if err != nil {
				res.HandleAPIError(w, apperr.NewUnauthorized("Invalid or expired session token."))
				return
			}

			// Add the entire claims object to the context
			ctx := context.WithValue(r.Context(), UserClaimsKey, claims)
			next.ServeHTTP(w, r.WithContext(ctx))
		})
	}
}
