-- Down migration to undo initial schema

-- Drop indexes
DROP INDEX IF EXISTS "idxSessionsUserId";
DROP INDEX IF EXISTS "idxSessionsRefreshToken";
DROP INDEX IF EXISTS "idxOauthProviderUser";
DROP INDEX IF EXISTS "idxUsersVerifyToken";
DROP INDEX IF EXISTS "idxUsersResetToken";
DROP INDEX IF EXISTS "idxUsersEmail";

-- Drop tables
DROP TABLE IF EXISTS "userSessions" CASCADE;
DROP TABLE IF EXISTS "userOauthConnections" CASCADE;
DROP TABLE IF EXISTS "users" CASCADE;
