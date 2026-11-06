-- =============================================================================
-- Project Queries
-- =============================================================================

-- name: CreateProject :one
INSERT INTO "projects" (
    "userId", "name", "slug", "gitRepoUrl", "gitBranch", "gitProvider", "isMonorepo", "description"
) VALUES (
    $1, $2, $3, $4, $5, $6, $7, $8
) RETURNING *;

-- name: GetProjectById :one
SELECT * FROM "projects" WHERE "id" = $1;

-- name: GetProjectBySlug :one
SELECT * FROM "projects" WHERE "slug" = $1;

-- name: ListProjectsByUserId :many
SELECT * FROM "projects"
WHERE "userId" = $1 AND "isActive" = TRUE
ORDER BY "createdAt" DESC
LIMIT $2 OFFSET $3;

-- name: UpdateProject :one
UPDATE "projects"
SET
    "name" = COALESCE($2, "name"),
    "gitBranch" = COALESCE($3, "gitBranch"),
    "isMonorepo" = COALESCE($4, "isMonorepo"),
    "description" = COALESCE($5, "description"),
    "updatedAt" = NOW()
WHERE "id" = $1
RETURNING *;

-- name: DeleteProject :exec
DELETE FROM "projects" WHERE "id" = $1;

-- name: ToggleProjectFavorite :one
UPDATE "projects"
SET
    "isFavorite" = $2,
    "updatedAt" = NOW()
WHERE "id" = $1
RETURNING *;

-- name: UpdateProjectSlug :one
UPDATE "projects"
SET
    "slug" = $2,
    "updatedAt" = NOW()
WHERE "id" = $1
RETURNING *;

-- =============================================================================
-- Service Queries
-- =============================================================================

-- name: CreateService :one
INSERT INTO "projectServices" (
    "projectId", "name", "slug", "rootDirectory", "serviceType",
    "installCommand", "buildCommand", "startCommand", "outputDirectory",
    "port", "framework", "runtime", "runtimeVersion", "defaultSubdomain"
) VALUES (
    $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14
) RETURNING *;

-- name: GetServiceById :one
SELECT * FROM "projectServices" WHERE "id" = $1;

-- name: ListServicesByProjectId :many
SELECT * FROM "projectServices"
WHERE "projectId" = $1
ORDER BY "createdAt" ASC;

-- name: UpdateService :one
UPDATE "projectServices"
SET
    "name" = COALESCE($2, "name"),
    "rootDirectory" = COALESCE($3, "rootDirectory"),
    "serviceType" = COALESCE($4, "serviceType"),
    "installCommand" = $5,
    "buildCommand" = $6,
    "startCommand" = $7,
    "outputDirectory" = $8,
    "port" = COALESCE($9, "port"),
    "framework" = COALESCE($10, "framework"),
    "runtime" = COALESCE($11, "runtime"),
    "runtimeVersion" = $12,
    "updatedAt" = NOW()
WHERE "id" = $1
RETURNING *;

-- name: SetServiceProductionDeployment :exec
UPDATE "projectServices"
SET "productionDeploymentId" = $2, "updatedAt" = NOW()
WHERE "id" = $1;

-- name: DeleteService :exec
DELETE FROM "projectServices" WHERE "id" = $1;

-- =============================================================================
-- Deployment Queries
-- =============================================================================

-- name: CreateDeployment :one
INSERT INTO "deployments" (
    "serviceId", "deploymentNumber", "commitHash", "commitMessage", "branch",
    "status", "buildCommand", "installCommand", "startCommand", "outputDirectory", "triggeredBy"
) VALUES (
    $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11
) RETURNING *;

-- name: GetDeploymentById :one
SELECT * FROM "deployments" WHERE "id" = $1;

-- name: ListDeploymentsByServiceId :many
SELECT * FROM "deployments"
WHERE "serviceId" = $1
ORDER BY "createdAt" DESC
LIMIT $2 OFFSET $3;

-- name: ListDeploymentsByUserId :many
SELECT d.*, s.name as "serviceName", p.name as "projectName"
FROM "deployments" d
JOIN "projectServices" s ON d."serviceId" = s.id
JOIN "projects" p ON s."projectId" = p.id
WHERE p."userId" = $1
ORDER BY d."createdAt" DESC
LIMIT $2 OFFSET $3;

-- name: GetNextDeploymentNumber :one
SELECT COALESCE(MAX("deploymentNumber"), 0) + 1 AS "nextNumber"
FROM "deployments"
WHERE "serviceId" = $1;

-- name: UpdateDeploymentStatus :one
UPDATE "deployments"
SET
    "status" = $2,
    "errorMessage" = $3,
    "errorCode" = $4,
    "updatedAt" = NOW()
WHERE "id" = $1
RETURNING *;

-- name: UpdateDeploymentStarted :exec
UPDATE "deployments"
SET "status" = $2, "startedAt" = NOW(), "updatedAt" = NOW()
WHERE "id" = $1;

-- name: UpdateDeploymentFinished :exec
UPDATE "deployments"
SET
    "status" = $2,
    "finishedAt" = NOW(),
    "buildDurationMs" = $3,
    "deployDurationMs" = $4,
    "deploymentUrl" = $5,
    "updatedAt" = NOW()
WHERE "id" = $1;

-- name: UpdateDeploymentFailed :exec
UPDATE "deployments"
SET
    "status" = 'failed',
    "errorMessage" = $2,
    "errorCode" = $3,
    "finishedAt" = NOW(),
    "updatedAt" = NOW()
WHERE "id" = $1;

-- =============================================================================
-- Environment Variables Queries
-- =============================================================================

-- name: CreateEnvVar :one
INSERT INTO "projectEnvVars" (
    "projectId", "serviceId", "key", "encryptedValue", "isSecret", "target"
) VALUES (
    $1, $2, $3, $4, $5, $6
) RETURNING *;

-- name: CreateEnvVarsBulk :copyfrom
INSERT INTO "projectEnvVars" (
    "projectId", "serviceId", "key", "encryptedValue", "isSecret", "target"
) VALUES (
    $1, $2, $3, $4, $5, $6
);

-- name: ListEnvVarsByProjectId :many
SELECT * FROM "projectEnvVars"
WHERE "projectId" = $1
ORDER BY "key" ASC;

-- name: ListEnvVarsByServiceId :many
SELECT * FROM "projectEnvVars"
WHERE "serviceId" = $1 OR ("projectId" = $2 AND "serviceId" IS NULL)
ORDER BY "key" ASC;

-- name: DeleteEnvVar :exec
DELETE FROM "projectEnvVars" WHERE "id" = $1;

-- name: DeleteEnvVarsByProjectId :exec
DELETE FROM "projectEnvVars" WHERE "projectId" = $1;

-- =============================================================================
-- Deployment Logs Queries
-- =============================================================================

-- name: InsertDeploymentLog :exec
INSERT INTO "deploymentLogs" (
    "deploymentId", "level", "message", "source"
) VALUES (
    $1, $2, $3, $4
);

-- name: ListDeploymentLogs :many
SELECT * FROM "deploymentLogs"
WHERE "deploymentId" = $1
ORDER BY "timestamp" ASC;

-- =============================================================================
-- Domain Queries
-- =============================================================================

-- name: CreateDomain :one
INSERT INTO "projectDomains" (
    "serviceId", "domain", "verificationToken"
) VALUES (
    $1, $2, $3
) RETURNING *;

-- name: GetDomainByDomain :one
SELECT * FROM "projectDomains" WHERE "domain" = $1;

-- name: ListDomainsByServiceId :many
SELECT * FROM "projectDomains"
WHERE "serviceId" = $1
ORDER BY "createdAt" ASC;

-- name: UpdateDomainVerification :exec
UPDATE "projectDomains"
SET
    "verificationStatus" = $2::"domainVerificationStatus",
    "verifiedAt" = CASE WHEN $2::"domainVerificationStatus" = 'verified'::"domainVerificationStatus" THEN NOW() ELSE "verifiedAt" END,
    "lastCheckedAt" = NOW(),
    "updatedAt" = NOW()
WHERE "id" = $1;

-- name: DeleteDomain :exec
DELETE FROM "projectDomains" WHERE "id" = $1;
