package main

import (
	"fmt"

	"github.com/ixismail/backend-deploify/internals/config/env"
)

func main() {
	// Environment variables
	envs := env.LoadEnv()
	fmt.Println(envs)
}