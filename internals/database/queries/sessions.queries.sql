-- name: GetUserSessions :many
SELECT "id", "userAgent", "clientIp", "expiresAt", "createdAt", "refreshToken"
FROM "userSessions"
WHERE "userId" = $1
ORDER BY "createdAt" DESC;

-- name: DeleteUserSessionById :exec
DELETE FROM "userSessions"
WHERE "id" = $1 AND "userId" = $2;

-- name: DeleteAllOtherUserSessions :exec
DELETE FROM "userSessions"
WHERE "userId" = $1 AND "id" != $2;
