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
	CookieDomain      string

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

	// Encryption
	EncryptionKey string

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

	// Master Databases
	PostgresMasterUrl string
	MysqlMasterUrl    string
	MongoMasterUrl    string
}

func LoadEnv() *Config {

	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, relying on system environment variables")
	}

	return &Config{
		Port:              getOrDefault("PORT", "8080"),
		Environment:       getOrDefault("ENVIRONMENT", "prod"),
		FrontendBaseUrl:   mustGet("FRONTEND_BASE_URL"),
		CookieDomain:      getOrDefault("COOKIE_DOMAIN", ""),
		
		JWTSecret:  		 mustGet("JWT_SECRET"),
		EncryptionKey:       mustGet("ENCRYPTION_KEY"),
		AllowedOrigins:    strings.Split(mustGet("ALLOWED_ORIGINS"), ","),

		RedisUrl:          mustGet("REDIS_URL"),
		DatabaseUrl:       mustGet("DATABASE_URL"),

		ResendApiKey:      mustGet("RESEND_API_KEY"),
		ResendSenderEmail: mustGet("RESEND_SENDER_EMAIL"),

		GithubClientID:      mustGet("CLIENT_ID_GITHUB"),
		GithubClientSecret:  mustGet("CLIENT_SECRET_GITHUB"),
		GithubOAuthRedirect: mustGet("OAUTH_REDIRECT_GITHUB"),

		GitlabClientID:      mustGet("CLIENT_ID_GITLAB"),
		GitlabClientSecret:  mustGet("CLIENT_SECRET_GITLAB"),
		GitlabOAuthRedirect: mustGet("OAUTH_REDIRECT_GITLAB"),

		BitbucketClientID:      mustGet("CLIENT_ID_BITBUCKET"),
		BitbucketClientSecret:  mustGet("CLIENT_SECRET_BITBUCKET"),
		BitbucketOAuthRedirect: mustGet("OAUTH_REDIRECT_BITBUCKET"),

		CloudinaryCloudName:    mustGet("CLOUDINARY_CLOUD_NAME"),
		CloudinaryAPIKey:       mustGet("CLOUDINARY_API_KEY"),
		CloudinaryAPISecret:    mustGet("CLOUDINARY_API_SECRET"),

		PostgresMasterUrl: mustGet("POSTGRES_MASTER_URL"),
		MysqlMasterUrl:    mustGet("MYSQL_MASTER_URL"),
		MongoMasterUrl:    mustGet("MONGO_MASTER_URL"),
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
