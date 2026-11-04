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

	encKey := getSecretOrDefault("ENCRYPTION_KEY", "deploify-dev-encryption-key-32ch")
	if l := len([]byte(encKey)); l != 16 && l != 24 && l != 32 {
		log.Printf("WARN: ENCRYPTION_KEY is %d bytes; AES-GCM requires 16, 24, or 32 bytes", l)
	}

	return &Config{
		Port:              getOrDefault("PORT", "8080"),
		Environment:       getOrDefault("ENVIRONMENT", "prod"),
		FrontendBaseUrl:   getOrDefault("FRONTEND_BASE_URL", "http://localhost:3000"),
		CookieDomain:      getOrDefault("COOKIE_DOMAIN", ""),

		JWTSecret:      getSecretOrDefault("JWT_SECRET", "deploify-local-dev-jwt-secret-change-in-prod"),
		EncryptionKey:  encKey,
		AllowedOrigins: parseCSV(getOrDefault("ALLOWED_ORIGINS", "http://localhost:3000,http://localhost:3001,http://localhost:8080")),

		RedisUrl:    getOrDefault("REDIS_URL", "redis://localhost:6379"),
		DatabaseUrl: getSecretOrDefault("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/deploify?sslmode=disable"),

		ResendApiKey:      getSecretOrDefault("RESEND_API_KEY", ""),
		ResendSenderEmail: getOrDefault("RESEND_SENDER_EMAIL", "noreply@deploify.local"),

		GithubClientID:      getOrDefault("CLIENT_ID_GITHUB", ""),
		GithubClientSecret:  getSecretOrDefault("CLIENT_SECRET_GITHUB", ""),
		GithubOAuthRedirect: getOrDefault("OAUTH_REDIRECT_GITHUB", "http://localhost:8080/api/v1/oauth/github/callback"),

		GitlabClientID:      getOrDefault("CLIENT_ID_GITLAB", ""),
		GitlabClientSecret:  getSecretOrDefault("CLIENT_SECRET_GITLAB", ""),
		GitlabOAuthRedirect: getOrDefault("OAUTH_REDIRECT_GITLAB", "http://localhost:8080/api/v1/oauth/gitlab/callback"),

		BitbucketClientID:      getOrDefault("CLIENT_ID_BITBUCKET", ""),
		BitbucketClientSecret:  getSecretOrDefault("CLIENT_SECRET_BITBUCKET", ""),
		BitbucketOAuthRedirect: getOrDefault("OAUTH_REDIRECT_BITBUCKET", "http://localhost:8080/api/v1/oauth/bitbucket/callback"),

		CloudinaryCloudName: getOrDefault("CLOUDINARY_CLOUD_NAME", ""),
		CloudinaryAPIKey:    getSecretOrDefault("CLOUDINARY_API_KEY", ""),
		CloudinaryAPISecret: getSecretOrDefault("CLOUDINARY_API_SECRET", ""),

		PostgresMasterUrl: getSecretOrDefault("POSTGRES_MASTER_URL", ""),
		MysqlMasterUrl:    getSecretOrDefault("MYSQL_MASTER_URL", ""),
		MongoMasterUrl:    getSecretOrDefault("MONGO_MASTER_URL", ""),
	}
}

func parseCSV(raw string) []string {
	parts := strings.Split(raw, ",")
	out := make([]string, 0, len(parts))
	for _, p := range parts {
		if trimmed := strings.TrimSpace(p); trimmed != "" {
			out = append(out, trimmed)
		}
	}
	return out
}

func getSecretOrDefault(key string, fallback string) string {
	val := os.Getenv(key)
	if val == "" {
		if fallback != "" {
			log.Printf("Env var %s not set, using built-in default", key)
		} else {
			log.Printf("Optional env var %s not set; associated integration will be disabled", key)
		}
		return fallback
	}
	return val
}

func getOrDefault(key string, fallback string) string {
	val := os.Getenv(key)
	if val == "" {
		if fallback != "" {
			log.Printf("Env var %s not set, using fallback value: %s", key, fallback)
		} else {
			log.Printf("Optional env var %s not set, using empty value", key)
		}
		val = fallback
	}
	return val
}
