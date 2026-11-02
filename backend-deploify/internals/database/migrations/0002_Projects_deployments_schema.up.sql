-- =============================================================================
-- Migration 0002: Projects, Services, Deployments, Env Vars & Custom Domains
-- =============================================================================
-- Architecture: User → Project (git repo) → Services (frontend, backend) → Deployments
-- A single monorepo can spawn multiple services, each deployed independently.

-- =============================================================================
-- 1. Enums
-- =============================================================================

-- 1a. Deployment Status
CREATE TYPE "deploymentStatus" AS ENUM (
    'queued',       -- Deployment is accepted but not yet started
    'cloning',      -- Git repository is being cloned
    'building',     -- Build command is executing
    'deploying',    -- Build artifacts are being moved / process is starting
    'ready',        -- Deployment is live and serving traffic
    'failed',       -- Deployment failed at any stage
    'cancelled'     -- Deployment was manually cancelled
);

-- 1b. Service Type — determines how the service is deployed on the VPS
CREATE TYPE "serviceType" AS ENUM (
    'static_site',  -- Pre-built HTML/CSS/JS served via Nginx/Caddy (React, Vite, CRA, static Next.js export)
    'web_server'    -- Long-running process behind a reverse proxy (Go binary, Python/gunicorn, Node/Express, Next.js SSR)
);

-- 1c. Domain Verification Status
CREATE TYPE "domainVerificationStatus" AS ENUM (
    'pending',      -- User added the domain, DNS not yet verified
    'verified',     -- DNS records confirmed, domain is active
    'failed'        -- DNS verification failed or expired
);

-- =============================================================================
-- 2. Projects Table
-- =============================================================================
-- A project is the top-level entity representing a git repository.
-- It holds ONLY repo-level config. All build/deploy config lives on services.
-- A user can have many projects.
CREATE TABLE "projects" (

    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,

    -- Project Identity
    "name" VARCHAR(255) NOT NULL,                       -- User-facing project name (e.g., "my-fullstack-app")
    "slug" VARCHAR(255) NOT NULL,                       -- URL-safe unique slug (e.g., "my-fullstack-app-a1b2c3")

    -- Git Source Configuration (shared by all services in this project)
    "gitRepoUrl" TEXT NOT NULL,                         -- Clone URL from the frontend input
    "gitBranch" VARCHAR(255) NOT NULL DEFAULT 'main',   -- Default branch to deploy from
    "gitProvider" VARCHAR(50),                          -- 'github', 'gitlab', 'bitbucket', or NULL for generic git

    -- Monorepo Detection
    "isMonorepo" BOOLEAN NOT NULL DEFAULT FALSE,        -- TRUE if multiple services were auto-detected

    -- Metadata
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT TRUE,           -- Soft-delete / pause all deployments
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- A user cannot have two projects with the same slug
    CONSTRAINT "uniqueProjectSlug" UNIQUE ("slug"),
    -- A user cannot create duplicate projects for the same repo + branch
    CONSTRAINT "uniqueUserRepoBranch" UNIQUE ("userId", "gitRepoUrl", "gitBranch")
);

-- Indexes for projects table
CREATE INDEX "idxProjectsUserId" ON "projects"("userId");
CREATE INDEX "idxProjectsSlug" ON "projects"("slug");

-- =============================================================================
-- 3. Project Services Table
-- =============================================================================
-- A service is an independently deployable unit within a project.
-- For a simple repo: 1 project → 1 service.
-- For a monorepo:    1 project → N services (e.g., "frontend" + "api").
-- Each service has its own build config, runtime, subdomain, and deployments.
CREATE TABLE "projectServices" (

    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "projectId" UUID NOT NULL REFERENCES "projects"("id") ON DELETE CASCADE,

    -- Service Identity
    "name" VARCHAR(255) NOT NULL,                       -- e.g., "frontend", "api", "backend", "web", "docs"
    "slug" VARCHAR(255) NOT NULL,                       -- URL-safe slug for this service within the project

    -- Source Configuration (where in the repo this service lives)
    "rootDirectory" TEXT NOT NULL DEFAULT './',          -- Relative path in the repo (e.g., "./frontend", "./services/api", "./")

    -- Service Type (determines deployment strategy on VPS)
    "serviceType" "serviceType" NOT NULL DEFAULT 'static_site',

    -- Build Configuration (NULL = app layer auto-detects from framework)
    "installCommand" TEXT,                              -- e.g., 'npm install', 'pip install -r requirements.txt', NULL for Go
    "buildCommand" TEXT,                                -- e.g., 'npm run build', 'go build -o app ./cmd/server'
    "startCommand" TEXT,                                -- e.g., './app', 'node server.js', 'gunicorn app:app' (required for web_server)
    "outputDirectory" TEXT,                             -- e.g., 'dist', 'build', '.next', 'out' (required for static_site)
    "port" INT DEFAULT 3000,                            -- Port the service listens on (for web_server, reverse proxy forwards here)

    -- Framework & Runtime Detection
    "framework" VARCHAR(100),                           -- Auto-detected or user-set: 'nextjs', 'vite', 'cra', 'express', 'go', 'flask', 'django', 'fastapi'
    "runtime" VARCHAR(50) NOT NULL DEFAULT 'node',      -- 'node', 'go', 'python' — determines which build toolchain to use
    "runtimeVersion" VARCHAR(20),                       -- e.g., '20' (Node), '1.22' (Go), '3.12' (Python)

    -- Deployment State
    "productionDeploymentId" UUID,                      -- FK added via ALTER after deployments table exists
    "defaultSubdomain" VARCHAR(255) UNIQUE NOT NULL,    -- Auto-generated (e.g., "my-app-frontend-a1b2c3.deploify.app")

    -- Metadata
    "isActive" BOOLEAN NOT NULL DEFAULT TRUE,           -- Pause this specific service
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- A project cannot have two services with the same slug
    CONSTRAINT "uniqueProjectServiceSlug" UNIQUE ("projectId", "slug"),
    -- A project cannot have two services pointing to the same root directory
    CONSTRAINT "uniqueProjectServiceRoot" UNIQUE ("projectId", "rootDirectory")
);

-- Indexes for projectServices table
CREATE INDEX "idxServicesProjectId" ON "projectServices"("projectId");
CREATE INDEX "idxServicesSubdomain" ON "projectServices"("defaultSubdomain");

-- =============================================================================
-- 4. Deployments Table
-- =============================================================================
-- Each deployment represents a single build + deploy attempt for a SERVICE (not project).
-- A service can have many deployments, but only one is the "production" deployment.
CREATE TABLE "deployments" (

    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "serviceId" UUID NOT NULL REFERENCES "projectServices"("id") ON DELETE CASCADE,

    -- Deployment Identity
    "deploymentNumber" INT NOT NULL,                    -- Sequential number per service (1, 2, 3, ...)
    "commitHash" VARCHAR(40),                           -- Git commit SHA that was deployed
    "commitMessage" TEXT,                               -- Git commit message for display
    "branch" VARCHAR(255) NOT NULL DEFAULT 'main',      -- Branch that was deployed

    -- Status Tracking
    "status" "deploymentStatus" NOT NULL DEFAULT 'queued',

    -- Build Snapshot (frozen copy of service config at deploy time)
    "buildCommand" TEXT,                                -- Snapshot of build command used
    "installCommand" TEXT,                              -- Snapshot of install command used
    "startCommand" TEXT,                                -- Snapshot of start command used
    "outputDirectory" TEXT,                             -- Snapshot of output dir used

    -- Timing
    "buildDurationMs" INT,                              -- How long the build took (ms)
    "deployDurationMs" INT,                             -- How long the full deploy took (ms)

    -- Deployment Output
    "deploymentUrl" TEXT,                               -- Unique URL for this specific deployment
    "buildLogPath" TEXT,                                -- Path to the build log file on disk

    -- Error Tracking
    "errorMessage" TEXT,                                -- Human-readable error if status = 'failed'
    "errorCode" VARCHAR(50),                            -- Machine-readable: 'BUILD_FAILED', 'CLONE_FAILED', 'START_FAILED'

    -- Metadata
    "triggeredBy" VARCHAR(50) NOT NULL DEFAULT 'manual', -- 'manual', 'git_push', 'redeploy'
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "startedAt" TIMESTAMPTZ,                            -- When the build actually started
    "finishedAt" TIMESTAMPTZ,                           -- When the build finished (success or failure)

    -- Each service has unique sequential deployment numbers
    CONSTRAINT "uniqueServiceDeploymentNumber" UNIQUE ("serviceId", "deploymentNumber")
);

-- Now add the FK from projectServices.productionDeploymentId -> deployments.id
ALTER TABLE "projectServices"
    ADD CONSTRAINT "fkProductionDeployment"
    FOREIGN KEY ("productionDeploymentId")
    REFERENCES "deployments"("id")
    ON DELETE SET NULL;

-- Indexes for deployments table
CREATE INDEX "idxDeploymentsServiceId" ON "deployments"("serviceId");
CREATE INDEX "idxDeploymentsStatus" ON "deployments"("status");
CREATE INDEX "idxDeploymentsCreatedAt" ON "deployments"("createdAt" DESC);
CREATE INDEX "idxDeploymentsServiceCreated" ON "deployments"("serviceId", "createdAt" DESC);

-- =============================================================================
-- 5. Environment Variables Table
-- =============================================================================
-- Env vars can be scoped to a specific service OR shared across all services in a project.
-- If serviceId is NULL, the var is injected into ALL services during build/runtime.
CREATE TABLE "projectEnvVars" (

    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "projectId" UUID NOT NULL REFERENCES "projects"("id") ON DELETE CASCADE,
    "serviceId" UUID REFERENCES "projectServices"("id") ON DELETE CASCADE,  -- NULL = project-wide (injected into all services)

    -- Environment Variable Data
    "key" VARCHAR(255) NOT NULL,                        -- Variable name (e.g., "DATABASE_URL")
    "encryptedValue" TEXT NOT NULL,                     -- Encrypted value (encrypt at app layer before storing)
    "isSecret" BOOLEAN NOT NULL DEFAULT TRUE,           -- If true, value is masked in UI after creation

    -- Target environments
    "target" VARCHAR(50)[] NOT NULL DEFAULT '{production}',  -- Array of: 'production', 'preview', 'development'

    -- Metadata
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Prevent duplicate keys per service (or per project if serviceId is NULL)
    CONSTRAINT "uniqueServiceEnvKey" UNIQUE ("projectId", "serviceId", "key")
);

-- Indexes for projectEnvVars table
CREATE INDEX "idxEnvVarsProjectId" ON "projectEnvVars"("projectId");
CREATE INDEX "idxEnvVarsServiceId" ON "projectEnvVars"("serviceId") WHERE "serviceId" IS NOT NULL;

-- =============================================================================
-- 6. Custom Domains Table
-- =============================================================================
-- Domains are attached to a SERVICE (not project), because in a monorepo
-- the frontend and API need different domains (e.g., app.example.com vs api.example.com).
CREATE TABLE "projectDomains" (

    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "serviceId" UUID NOT NULL REFERENCES "projectServices"("id") ON DELETE CASCADE,

    -- Domain Configuration
    "domain" VARCHAR(255) NOT NULL,                     -- The custom domain (e.g., "app.example.com")
    "isWwwRedirect" BOOLEAN NOT NULL DEFAULT FALSE,     -- If true, www.domain redirects to apex or vice versa

    -- DNS Verification
    "verificationStatus" "domainVerificationStatus" NOT NULL DEFAULT 'pending',
    "verificationToken" VARCHAR(255),                   -- TXT record value for DNS verification
    "verifiedAt" TIMESTAMPTZ,                           -- When DNS was successfully verified
    "lastCheckedAt" TIMESTAMPTZ,                        -- Last time we checked DNS records

    -- SSL/TLS
    "sslStatus" VARCHAR(50) NOT NULL DEFAULT 'pending', -- 'pending', 'provisioning', 'active', 'failed'
    "sslExpiresAt" TIMESTAMPTZ,                         -- When the SSL cert expires

    -- Metadata
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- A domain can only belong to one service globally
    CONSTRAINT "uniqueDomain" UNIQUE ("domain")
);

-- Indexes for projectDomains table
CREATE INDEX "idxDomainsServiceId" ON "projectDomains"("serviceId");
CREATE INDEX "idxDomainsDomain" ON "projectDomains"("domain");
CREATE INDEX "idxDomainsVerificationStatus" ON "projectDomains"("verificationStatus");

-- =============================================================================
-- 7. Deployment Logs Table
-- =============================================================================
CREATE TABLE "deploymentLogs" (

    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "deploymentId" UUID NOT NULL REFERENCES "deployments"("id") ON DELETE CASCADE,

    -- Log Data
    "timestamp" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "level" VARCHAR(20) NOT NULL DEFAULT 'info',        -- 'info', 'warn', 'error', 'debug'
    "message" TEXT NOT NULL,
    "source" VARCHAR(50) NOT NULL DEFAULT 'build',      -- 'clone', 'install', 'build', 'deploy', 'system'

    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX "idxDeploymentLogsDeploymentId" ON "deploymentLogs"("deploymentId", "timestamp" ASC);
