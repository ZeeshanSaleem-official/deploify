package middleware

import (
	"net/http"

	"github.com/rs/cors"
)

func SetupCORS(next http.Handler, allowedOrigins []string) http.Handler {
	
	c := cors.New(cors.Options{

		// Strict Origins: No "*" in production.
		AllowedOrigins: allowedOrigins,

		// Explicit Methods: Only allow what our API actually uses.
		AllowedMethods: []string{
			http.MethodGet,
			http.MethodPost,
			http.MethodPut,
			http.MethodPatch,
			http.MethodDelete,
			http.MethodOptions, // Required for preflight
		},

		// Explicit Headers: Browsers block custom headers by default.
		AllowedHeaders: []string{
			"Accept",
			"Authorization",
			"Content-Type",
			"X-CSRF-Token",
		},

		// Credentials: For cookies or stateful sessions
		AllowCredentials: true,

		// Performance optimization
		// Browsers send a blank "OPTIONS" request before every POST/PUT/DELETE
		// to ask the server if it's allowed. Caching this saves a full round trip.
		MaxAge: 300, // Cache the preflight response for 5 minutes

	})

	// Wraping existing router
	return c.Handler(next)
}