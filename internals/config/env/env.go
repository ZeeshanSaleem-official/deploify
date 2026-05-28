package env

import (
	"log"
	"os"
	"strings"

	"github.com/joho/godotenv"
)

type Config struct {
	// App Config
	Port              string
	FrontendBaseUrl   string
	Environment       string

	// Database
	DatabaseUrl       string
	RedisUrl          string

	// Resend Email
	ResendApiKey      string
	ResendSenderEmail string

	// CORS
	AllowedOrigins    []string
	
	// JWT
	JWTSecret   string

	// GitHub OAuth
	GithubClientID      string
	GithubClientSecret  string
	GithubOAuthRedirect string

	// GitLab OAuth
	GitlabClientID      string
	GitlabClientSecret  string
	GitlabOAuthRedirect string

	// Bitbucket OAuth
	BitbucketClientID      string
	BitbucketClientSecret  string
	BitbucketOAuthRedirect string

	// Cloudinary
	CloudinaryCloudName string
	CloudinaryAPIKey    string
	CloudinaryAPISecret string
}

func LoadEnv() *Config {

	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, relying on system environment variables")
	}

	return &Config{
		Environment:       getOrDefault("ENVIRONMENT", "prod"),
		FrontendBaseUrl:   mustGet("FRONTEND_BASE_URL"),
		Port:              getOrDefault("PORT", "8080"),
		DatabaseUrl:       mustGet("DATABASE_URL"),
		RedisUrl:          mustGet("REDIS_URL"),
		ResendApiKey:      mustGet("RESEND_API_KEY"),
		ResendSenderEmail: mustGet("RESEND_SENDER_EMAIL"),
		AllowedOrigins: strings.Split(mustGet("ALLOWED_ORIGINS"), ","),
		JWTSecret:  mustGet("JWT_SECRET"),
		GithubClientID:      mustGet("GITHUB_CLIENT_ID"),
		GithubClientSecret:  mustGet("GITHUB_CLIENT_SECRET"),
		GithubOAuthRedirect: mustGet("GITHUB_OAUTH_REDIRECT"),
		GitlabClientID:      mustGet("GITLAB_CLIENT_ID"),
		GitlabClientSecret:  mustGet("GITLAB_CLIENT_SECRET"),
		GitlabOAuthRedirect: mustGet("GITLAB_OAUTH_REDIRECT"),
		BitbucketClientID:      mustGet("BITBUCKET_CLIENT_ID"),
		BitbucketClientSecret:  mustGet("BITBUCKET_CLIENT_SECRET"),
		BitbucketOAuthRedirect: mustGet("BITBUCKET_OAUTH_REDIRECT"),
		CloudinaryCloudName:    mustGet("CLOUDINARY_CLOUD_NAME"),
		CloudinaryAPIKey:       mustGet("CLOUDINARY_API_KEY"),
		CloudinaryAPISecret:    mustGet("CLOUDINARY_API_SECRET"),
	}
}

func mustGet(key string) string {
	val := os.Getenv(key)
	if val == "" {
		log.Fatalf("Required env %v is not set", key)
	}
	return val
}

func getOrDefault(key string, fallback string) string {
	val := os.Getenv(key)
	if val == "" {
		log.Printf("Env var %s not set, using fallback value: %s", key, fallback)
		val = fallback
	}
	return val
}
