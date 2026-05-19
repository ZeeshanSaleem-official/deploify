package main

import (
	"fmt"
	"log"
	"net/http"
	"time"

	"github.com/ixismail/backend-deploify/internals/api/router"
	"github.com/ixismail/backend-deploify/internals/config/env"
	"github.com/ixismail/backend-deploify/internals/database"
)

func main() {
	// Environment variables
	envs := env.LoadEnv()

	// DATABASE
	db := database.New(envs)
	defer db.Close()

	// ROUTER
	r := router.New(envs, db.Pool)

	srv := &http.Server{
		Addr:         ":" + envs.Port,
		Handler:      r,
		ReadTimeout:  10 * time.Second,
		WriteTimeout: 10 * time.Second,
		IdleTimeout:  120 * time.Second,
	}

	fmt.Printf("Server is listening on http://localhost:%s\n", envs.Port)
	if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
		log.Fatalf("Error listening server: %v", err)
	}

}