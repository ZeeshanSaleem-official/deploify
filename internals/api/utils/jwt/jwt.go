package jwt

import (
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/ixismail/backend-deploify/internals/config/env"
	"github.com/jackc/pgx/v5/pgtype"
)

// Standard claims plus custom data
type CustomClaims struct {
	UserID   pgtype.UUID `json:"userId"`
	FullName string      `json:"fullName"`
	Email    string      `json:"email"`
	jwt.RegisteredClaims
}

// GenerateRefreshToken creates a new long-lived refresh token.
func GenerateRefreshToken(userID pgtype.UUID, fullName string, email string, envs *env.Config) (string, error) {
	refreshClaims := CustomClaims{
		UserID:   userID,
		FullName: fullName,
		Email:    email,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(7 * 24 * time.Hour)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
		},
	}
	refreshToken := jwt.NewWithClaims(jwt.SigningMethodHS256, refreshClaims)
	return refreshToken.SignedString([]byte(envs.JWTRefreshSecret))
}

// ValidateRefreshToken parses and validates a refresh token JWT, returning its claims.
func ValidateRefreshToken(tokenString string, envs *env.Config) (*CustomClaims, error) {
	token, err := jwt.ParseWithClaims(tokenString, &CustomClaims{}, func(t *jwt.Token) (interface{}, error) {
		if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, jwt.ErrSignatureInvalid
		}
		return []byte(envs.JWTRefreshSecret), nil
	})
	if err != nil {
		return nil, err
	}
	claims, ok := token.Claims.(*CustomClaims)
	if !ok || !token.Valid {
		return nil, jwt.ErrSignatureInvalid
	}
	return claims, nil
}

// GenerateAccessToken creates a new short-lived access token.
func GenerateAccessToken(userID pgtype.UUID, fullName string, email string, envs *env.Config) (string, error) {
	accessClaims := CustomClaims{
		UserID:   userID,
		FullName: fullName,
		Email:    email,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(15 * time.Minute)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
		},
	}
	accessToken := jwt.NewWithClaims(jwt.SigningMethodHS256, accessClaims)
	return accessToken.SignedString([]byte(envs.JWTAccessSecret))
}