package router

import (
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/ixismail/backend-deploify/internals/api/handlers"
	"github.com/ixismail/backend-deploify/internals/api/services"
	"github.com/ixismail/backend-deploify/internals/config/env"
	"github.com/ixismail/backend-deploify/internals/database/repository"
	"github.com/ixismail/backend-deploify/internals/worker"
	"github.com/jackc/pgx/v5/pgxpool"
)

func New(envs *env.Config, dbpool *pgxpool.Pool, producer *worker.Producer) *chi.Mux {

	r := chi.NewRouter()

	r.Use(middleware.RealIP)
	r.Use(middleware.RequestID)
	r.Use(middleware.Logger)
	r.Use(middleware.Recoverer)

	r.Get("/", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
		w.Write([]byte("Welcome to the API"))
	})

	repo := repository.New(dbpool)
	authService := services.NewAuthService(repo, producer, envs)
	authHandler := handlers.NewAuthHandler(authService)

	r.Route("/api/v1", func(r chi.Router) {

		// Auth Routes
		r.Post("/auth/register", authHandler.HandleRegister)

		r.Get("/auth/github", authHandler.HandleContinueWithGithub)
		r.Get("/auth/github/callback", authHandler.HandleContinueWithGithubCallback)

		// r.Get("/auth/gitlab", authHandler.HandleContinueWithGitlab)
		// r.Get("/auth/gitlab/callback", authHandler.HandleContinueWithGitlabCallback)

		// r.Get("/auth/bitbucket", authHandler.HandleContinueWithBitbucket)
		// r.Get("/auth/bitbucket/callback", authHandler.HandleContinueWithBitbucketCallback)

		r.Post("/auth/logout", authHandler.HandleLogout)
	})

	return r
}
