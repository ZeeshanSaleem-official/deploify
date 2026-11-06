package router

import (
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/ixismail/backend-deploify/internals/api/handlers"
	"github.com/ixismail/backend-deploify/internals/api/services"
	"github.com/ixismail/backend-deploify/internals/config"
	"github.com/ixismail/backend-deploify/internals/config/env"
	"github.com/ixismail/backend-deploify/internals/database/repository"
	"github.com/ixismail/backend-deploify/internals/deployer"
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
	
	oauthService := services.NewOAuthService(repo, envs)
	oauthHandler := handlers.NewOAuthHandler(oauthService)

	userService := services.NewUserService(repo, config.NewCloudinaryConfig(envs))
	userHandler := handlers.NewUserHandler(userService, envs)

	userDbService := services.NewUserDbService(repo, envs)
	userDbHandler := handlers.NewUserDbHandler(userDbService)

	// Deployment Engine (shared, thread-safe)
	engine := deployer.NewEngineWithEnv(repo, envs.Environment)

	projectService := services.NewProjectService(repo, engine, envs, oauthService)
	projectHandler := handlers.NewProjectHandler(projectService)

	r.Route("/api/v1", func(r chi.Router) {

		r.Mount("/auth", AuthRoutes(authHandler, envs))
		r.Mount("/oauth", OauthRoutes(oauthHandler))
		r.Mount("/users", UserRoutes(userHandler, envs))
		r.Mount("/projects", ProjectRoutes(projectHandler, envs))
		r.Mount("/deployments", DeploymentRoutes(projectHandler, envs))
		r.Mount("/user-databases", UserDbRoutes(userDbHandler, envs))
	})

	return r
}
