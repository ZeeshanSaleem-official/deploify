-- name: CreateUserDatabase :one
INSERT INTO "userDatabases" (
  "userId", "engine", "dbName", "connectionUrl"
) VALUES (
  $1, $2, $3, $4
) RETURNING *;

-- name: GetUserDatabases :many
SELECT * FROM "userDatabases"
WHERE "userId" = $1
ORDER BY "createdAt" DESC;

-- name: GetUserDatabaseById :one
SELECT * FROM "userDatabases"
WHERE "id" = $1 AND "userId" = $2;

-- name: DeleteUserDatabase :exec
DELETE FROM "userDatabases"
WHERE "id" = $1 AND "userId" = $2;
