package jwt

import (
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
	"github.com/ixismail/backend-deploify/internals/config/env"
	"github.com/jackc/pgx/v5/pgtype"
)

//
type UserSessionClaims struct {
    UserID       	string `json:"userId"`
    Email        	string `json:"email"`
    AccessToken  	string `json:"accessToken"`
	AccessTokenExp  *jwt.NumericDate `json:"accessTokenExp"`
    RefreshToken 	string `json:"refreshToken"`
    jwt.RegisteredClaims
}

// GenerateAccessToken creates a new short-lived access token.
func GenerateAccessToken(userID pgtype.UUID, envs *env.Config) (string, error) {

	accessClaims := jwt.MapClaims{
		"sub": userID,
		"exp": time.Now().Add(15 * time.Minute).Unix(),
	}
	
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, accessClaims)
	signedToken, err := token.SignedString([]byte(envs.JWTSecret))

	if err != nil {
		return "", err 
	}

	return signedToken, nil
}

// GenerateRefreshToken creates a new long-lived refresh token.
func GenerateRefreshToken(userID pgtype.UUID, envs *env.Config) (string, error) {

	refreshClaims := jwt.MapClaims{
		"sub": userID,
		"exp": time.Now().Add(7 * 24 * time.Hour).Unix(),
		"jti": uuid.NewString(),
	}
	
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, refreshClaims)
	signedToken, err := token.SignedString([]byte(envs.JWTSecret))

	if err != nil {
		return "", err 
	}

	return signedToken, nil
}

func GenerateSession(userID pgtype.UUID, email string, accessToken string, refreshToken string, envs *env.Config) (string, error) {
	sessionClaims := UserSessionClaims{
        UserID:       userID.String(),
        Email:        email,
        AccessToken:  accessToken,
		AccessTokenExp: jwt.NewNumericDate(time.Now().Add(15 * time.Minute)),
        RefreshToken: refreshToken,
        RegisteredClaims: jwt.RegisteredClaims{
            ExpiresAt: jwt.NewNumericDate(time.Now().Add(7 * 24 * time.Hour)), // 7 days
        },
    }

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, sessionClaims)
	signedToken, err := token.SignedString([]byte(envs.JWTSecret))

	if err != nil {
		return "", err 
	}

	return signedToken, nil
}

// ValidateSessionToken parses and validates a session token JWT, returning its claims.
func ValidateSessionToken(tokenString string, envs *env.Config) (*UserSessionClaims, error) {
	token, err := jwt.ParseWithClaims(tokenString, &UserSessionClaims{}, func(t *jwt.Token) (any, error) {
		if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, jwt.ErrSignatureInvalid
		}
		return []byte(envs.JWTSecret), nil
	})
	if err != nil {
		return nil, err
	}
	claims, ok := token.Claims.(*UserSessionClaims)
	if !ok || !token.Valid {
		return nil, jwt.ErrSignatureInvalid
	}
	return claims, nil
}