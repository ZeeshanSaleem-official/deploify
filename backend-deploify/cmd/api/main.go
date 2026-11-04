package main

import (
	"fmt"
	"log"
	"net/http"
	"time"

	"github.com/hibiken/asynq"
	middleware "github.com/ixismail/backend-deploify/internals/api/middlerware"
	"github.com/ixismail/backend-deploify/internals/api/router"
	"github.com/ixismail/backend-deploify/internals/config/env"
	"github.com/ixismail/backend-deploify/internals/database"
	"github.com/ixismail/backend-deploify/internals/mailer"
	"github.com/ixismail/backend-deploify/internals/worker"
)

func main() {
	// Environment variables
	envs := env.LoadEnv()

	// DATABASE
	db := database.New(envs)
	defer db.Close()

	// MAILER
	m := mailer.NewResendMailer(envs.ResendApiKey, envs.ResendSenderEmail)

	// asynq REDIS CONNECTION OPTIONS
	opts, err := asynq.ParseRedisURI(envs.RedisUrl)
	if err != nil {
		log.Fatalf("Invalid REDIS_URL: %v", err)
	}

	// CONSUMER
	c := worker.NewConsumer(opts, m)
	go func() {
		if err := c.Start(); err != nil {
			log.Fatalf("Failed to start task processor: %v", err)
		}
	}()

	// PRODUCER
	producer := worker.NewProducer(opts)

	// ROUTER
	r := router.New(envs, db.Pool, producer)

	// Setup CORS
	newRouter := middleware.SetupCORS(r, envs.AllowedOrigins)

	srv := &http.Server{
		Addr:         ":" + envs.Port,
		Handler:      newRouter,
		ReadTimeout:  10 * time.Second,
		WriteTimeout: 10 * time.Minute, // Increased to allow long-lived SSE connections
		IdleTimeout:  120 * time.Second,
	}

	fmt.Printf("Server is listening on http://localhost:%s\n", envs.Port)
	if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
		log.Fatalf("Error listening server: %v", err)
	}

}