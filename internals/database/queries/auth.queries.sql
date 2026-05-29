-- name: RegisterUserInDB :one
-- Creates a new user in the database.
INSERT INTO users (
    "fullName", 
    email, 
    "passwordHash", 
    "avatarUrl",
    "verifyEmailToken",
    "verifyEmailTokenExpiry"
) VALUES (
    $1, $2, $3, $4, $5, $6
)
RETURNING id, "fullName", email, "avatarUrl", "createdAt", "updatedAt";

-- name: UpdateUnverifiedUser :one
-- Updates the credentials and token of an existing user ONLY if they have not been verified yet.
UPDATE users 
SET 
    "fullName" = $2,
    "passwordHash" = $3,
    "verifyEmailToken" = $4,
    "verifyEmailTokenExpiry" = $5,
    "updatedAt" = NOW()
WHERE 
    email = $1 
    AND "isVerified" = false
RETURNING *;

-- name: CreateSession :one
-- Creates a new session for the user after a successful login.
INSERT INTO "userSessions" (
    "userId", 
    "refreshToken", 
    "userAgent", 
    "clientIp", 
    "expiresAt"
) VALUES (
    $1, $2, $3, $4, $5
)
RETURNING *;

-- name: DeleteAllUserSessions :exec
-- Deletes all sessions associated with a user, forcing them to log in again.
DELETE FROM "userSessions"
WHERE "userId" = $1;

-- name: DeleteSessionByToken :one
-- Deletes a single session by its hashed refresh token. Returns the userId for logout-all-devices.
DELETE FROM "userSessions"
WHERE "refreshToken" = $1
RETURNING "userId";

-- name: ResetUserPassword :one
-- Updates user password, clears reset token, and deletes all active sessions in a single query.
WITH updated_user AS (
    UPDATE users
    SET 
        "passwordHash" = $2,
        "resetPassToken" = NULL,
        "resetPassTokenExpiry" = NULL,
        "updatedAt" = CURRENT_TIMESTAMP
    WHERE "resetPassToken" = $1 AND "resetPassTokenExpiry" > NOW()
    RETURNING id
),
deleted_sessions AS (
    DELETE FROM "userSessions"
    WHERE "userId" IN (SELECT id FROM updated_user)
    RETURNING "userId"
)
SELECT id FROM updated_user;

-- name: VerifyUserEmailWithToken :one
-- Updates the user's status to verified and sets email tokens to NULL after checking the token and expiry.

UPDATE users
SET 
    "isVerified" = true,
    "verifyEmailToken" = NULL,
    "verifyEmailTokenExpiry" = NULL,
    "updatedAt" = CURRENT_TIMESTAMP
WHERE "verifyEmailToken" = $1 AND "verifyEmailTokenExpiry" > NOW()
RETURNING id;

-- name: GetSessionByToken :one
-- Retrieves a valid session by its hashed refresh token.
-- Joins the user table to get the latest user info for token generation.
SELECT 
    s.id AS "sessionId",
    s."userId",
    s."expiresAt",
    u."fullName",
    u.email
FROM "userSessions" s
JOIN users u ON u.id = s."userId"
WHERE s."refreshToken" = $1 AND s."expiresAt" > NOW();

-- name: RotateSessionToken :exec
-- Atomically rotates the refresh token hash and extends the session expiry.
UPDATE "userSessions"
SET 
    "refreshToken" = $2,
    "expiresAt" = $3
WHERE "refreshToken" = $1;

-- name: SetUserResetToken :one
-- Generates a reset token for the user and sets its expiry time.
UPDATE users
SET 
    "resetPassToken" = $2,
    "resetPassTokenExpiry" = $3,
    "updatedAt" = CURRENT_TIMESTAMP
WHERE email = $1
RETURNING id, "fullName", email;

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

-- name: RevokeUserSessionByRefreshToken :exec
DELETE FROM "userSessions"
WHERE "refreshToken" = $1;

-- name: GetUserById :one
SELECT "id", "fullName", "email", "avatarUrl", "isVerified", "createdAt", "updatedAt" FROM users WHERE id = $1 LIMIT 1;

-- name: GetUserOAuthConnectionByUserId :one
SELECT * FROM "userOauthConnections"
WHERE "userId" = $1 AND "provider" = $2 LIMIT 1;

-- name: UpdateUserFullName :one
UPDATE users
SET 
    "fullName" = $2,
    "updatedAt" = CURRENT_TIMESTAMP
WHERE id = $1
RETURNING id, "fullName", email, "avatarUrl", "createdAt", "updatedAt";

-- name: DeleteUser :exec
DELETE FROM users
WHERE id = $1;

-- name: GetUserPasswordHashById :one
SELECT "passwordHash" FROM users WHERE id = $1 LIMIT 1;

-- name: UpdateUserPassword :one
WITH updated_user AS (
    UPDATE users
    SET 
        "passwordHash" = $2,
        "updatedAt" = CURRENT_TIMESTAMP
    WHERE users.id = $1
    RETURNING users.id
),
deleted_sessions AS (
    DELETE FROM "userSessions"
    WHERE "userId" IN (SELECT id FROM updated_user)
    RETURNING "userId"
)
SELECT updated_user.id FROM updated_user;

-- name: UpdateUserAvatarUrl :one
UPDATE users
SET 
    "avatarUrl" = $2,
    "updatedAt" = CURRENT_TIMESTAMP
WHERE id = $1
RETURNING id, "fullName", email, "avatarUrl", "createdAt", "updatedAt";

-- name: DeleteUserOAuthConnection :exec
DELETE FROM "userOauthConnections"
WHERE "userId" = $1 AND "provider" = $2;
