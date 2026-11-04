package env

import (
	"testing"

	"github.com/ixismail/backend-deploify/internals/api/utils/crypto"
)

func TestLoadEnv_SafeDefaults(t *testing.T) {
	keys := []string{
		"PORT", "ENVIRONMENT", "FRONTEND_BASE_URL", "COOKIE_DOMAIN",
		"JWT_SECRET", "ENCRYPTION_KEY", "ALLOWED_ORIGINS",
		"REDIS_URL", "DATABASE_URL", "RESEND_API_KEY", "RESEND_SENDER_EMAIL",
		"CLIENT_ID_GITHUB", "CLIENT_SECRET_GITHUB", "OAUTH_REDIRECT_GITHUB",
		"CLIENT_ID_GITLAB", "CLIENT_SECRET_GITLAB", "OAUTH_REDIRECT_GITLAB",
		"CLIENT_ID_BITBUCKET", "CLIENT_SECRET_BITBUCKET", "OAUTH_REDIRECT_BITBUCKET",
		"CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET",
		"POSTGRES_MASTER_URL", "MYSQL_MASTER_URL", "MONGO_MASTER_URL",
	}
	for _, k := range keys {
		t.Setenv(k, "")
	}

	cfg := LoadEnv()

	if cfg.Port != "8080" {
		t.Fatalf("expected default Port 8080, got %q", cfg.Port)
	}
	if cfg.FrontendBaseUrl != "http://localhost:3000" {
		t.Fatalf("expected default FrontendBaseUrl http://localhost:3000, got %q", cfg.FrontendBaseUrl)
	}
	if len([]byte(cfg.EncryptionKey)) != 32 {
		t.Fatalf("expected 32-byte default EncryptionKey, got %d bytes", len([]byte(cfg.EncryptionKey)))
	}

	encrypted, err := crypto.Encrypt("secret-value", cfg.EncryptionKey)
	if err != nil {
		t.Fatalf("crypto.Encrypt failed with default key: %v", err)
	}
	decrypted, err := crypto.Decrypt(encrypted, cfg.EncryptionKey)
	if err != nil || decrypted != "secret-value" {
		t.Fatalf("crypto.Decrypt mismatch: got %q, err=%v", decrypted, err)
	}
	if len(cfg.AllowedOrigins) != 3 {
		t.Fatalf("expected 3 default AllowedOrigins, got %v", cfg.AllowedOrigins)
	}
}

func TestLoadEnv_AllowedOriginsTrimming(t *testing.T) {
	t.Setenv("ALLOWED_ORIGINS", " https://deploify.cloud , http://localhost:3000 , ")
	cfg := LoadEnv()

	if len(cfg.AllowedOrigins) != 2 || cfg.AllowedOrigins[0] != "https://deploify.cloud" || cfg.AllowedOrigins[1] != "http://localhost:3000" {
		t.Fatalf("unexpected parsed AllowedOrigins: %#v", cfg.AllowedOrigins)
	}
}

