-- name: GetUserByEmail :one
SELECT * FROM users WHERE email = $1 LIMIT 1;

-- name: CreateUser :one
INSERT INTO users (
  email, "fullName", "avatarUrl", "isVerified"
) VALUES (
  $1, $2, $3, $4
) RETURNING *;

-- name: CreateUserOAuthConnection :one
INSERT INTO "userOauthConnections" (
  "userId", provider, "providerUserId", "providerUsername", 
  "providerAccessToken", "providerRefreshToken", "providerAccessTokenExpiresAt"
) VALUES (
  $1, $2, $3, $4, $5, $6, $7
) RETURNING *;

-- name: UpdateUserOAuthConnection :one
UPDATE "userOauthConnections"
SET 
  "providerUsername" = $2,
  "providerAccessToken" = $3,
  "providerRefreshToken" = COALESCE($4, "providerRefreshToken"),
  "providerAccessTokenExpiresAt" = $5,
  "updatedAt" = NOW()
WHERE "id" = $1
RETURNING *;

-- name: GetUserOAuthConnection :one
SELECT * FROM "userOauthConnections" 
WHERE "provider" = $1 AND "providerUserId" = $2 LIMIT 1;

-- name: CreateUserSession :one
INSERT INTO "userSessions" (
  "userId", "refreshToken", "userAgent", "clientIp", "expiresAt"
) VALUES (
  $1, $2, $3, $4, $5
) RETURNING *;
