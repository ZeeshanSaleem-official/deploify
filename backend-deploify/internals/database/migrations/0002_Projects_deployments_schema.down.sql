-- Down migration to undo projects/services/deployments schema

-- Drop indexes
DROP INDEX IF EXISTS "idxDeploymentLogsDeploymentId";
DROP INDEX IF EXISTS "idxDomainsVerificationStatus";
DROP INDEX IF EXISTS "idxDomainsDomain";
DROP INDEX IF EXISTS "idxDomainsServiceId";
DROP INDEX IF EXISTS "idxEnvVarsServiceId";
DROP INDEX IF EXISTS "idxEnvVarsProjectId";
DROP INDEX IF EXISTS "idxDeploymentsServiceCreated";
DROP INDEX IF EXISTS "idxDeploymentsCreatedAt";
DROP INDEX IF EXISTS "idxDeploymentsStatus";
DROP INDEX IF EXISTS "idxDeploymentsServiceId";
DROP INDEX IF EXISTS "idxServicesSubdomain";
DROP INDEX IF EXISTS "idxServicesProjectId";
DROP INDEX IF EXISTS "idxProjectsSlug";
DROP INDEX IF EXISTS "idxProjectsUserId";

-- Drop FK constraint before dropping referenced table
ALTER TABLE "projectServices" DROP CONSTRAINT IF EXISTS "fkProductionDeployment";

-- Drop tables (order matters due to foreign keys)
DROP TABLE IF EXISTS "deploymentLogs" CASCADE;
DROP TABLE IF EXISTS "projectDomains" CASCADE;
DROP TABLE IF EXISTS "projectEnvVars" CASCADE;
DROP TABLE IF EXISTS "deployments" CASCADE;
DROP TABLE IF EXISTS "projectServices" CASCADE;
DROP TABLE IF EXISTS "projects" CASCADE;

-- Drop enums
DROP TYPE IF EXISTS "domainVerificationStatus";
DROP TYPE IF EXISTS "serviceType";
DROP TYPE IF EXISTS "deploymentStatus";
