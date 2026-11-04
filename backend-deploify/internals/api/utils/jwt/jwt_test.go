package jwt

import (
	"testing"

	"github.com/google/uuid"
	"github.com/ixismail/backend-deploify/internals/config/env"
	"github.com/jackc/pgx/v5/pgtype"
)

func TestGenerateRefreshToken_UniqueAcrossRapidCalls(t *testing.T) {
	cfg := &env.Config{JWTSecret: "test-secret-for-jwt-unit-tests-123456"}
	var uid pgtype.UUID
	if err := uid.Scan(uuid.NewString()); err != nil {
		t.Fatalf("scan uuid: %v", err)
	}

	tok1, err := GenerateRefreshToken(uid, cfg)
	if err != nil {
		t.Fatalf("first GenerateRefreshToken failed: %v", err)
	}
	tok2, err := GenerateRefreshToken(uid, cfg)
	if err != nil {
		t.Fatalf("second GenerateRefreshToken failed: %v", err)
	}
	if tok1 == tok2 {
		t.Fatalf("expected distinct refresh tokens on back-to-back calls, got identical token %q", tok1)
	}
}

func TestGenerateAndValidateSessionRoundTrip(t *testing.T) {
	cfg := &env.Config{JWTSecret: "test-secret-for-jwt-unit-tests-123456"}
	var uid pgtype.UUID
	rawID := uuid.NewString()
	if err := uid.Scan(rawID); err != nil {
		t.Fatalf("scan uuid: %v", err)
	}

	refresh, err := GenerateRefreshToken(uid, cfg)
	if err != nil {
		t.Fatalf("GenerateRefreshToken failed: %v", err)
	}
	access, err := GenerateAccessToken(uid, cfg)
	if err != nil {
		t.Fatalf("GenerateAccessToken failed: %v", err)
	}

	session, err := GenerateSession(uid, "tester@example.com", access, refresh, cfg)
	if err != nil {
		t.Fatalf("GenerateSession failed: %v", err)
	}

	claims, err := ValidateSessionToken(session, cfg)
	if err != nil {
		t.Fatalf("ValidateSessionToken failed: %v", err)
	}
	if claims.UserID != rawID || claims.Email != "tester@example.com" || claims.RefreshToken != refresh {
		t.Fatalf("unexpected claims: %+v", claims)
	}
}

