package main

import (
	"github.com/ixismail/backend-deploify/internals/config/env"
	"github.com/ixismail/backend-deploify/internals/database"
)

func main() {
	// Environment variables
	envs := env.LoadEnv()

	// DATABASE
	db := database.New(envs)
	defer db.Close()


}