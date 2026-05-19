-- 1. Core Users Table
CREATE TABLE "users" (

    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "email" VARCHAR(255) UNIQUE NOT NULL,
    "passwordHash" VARCHAR(255), 
    "fullName" VARCHAR(255),
    "avatarUrl" TEXT,
    
    -- Verification Status
    "isVerified" BOOLEAN NOT NULL DEFAULT FALSE,
    
    -- Authentication Tokens
    "resetPassToken" VARCHAR(255) DEFAULT NULL,
    "resetPassTokenExpiry" TIMESTAMPTZ DEFAULT NULL,
    "verifyEmailToken" VARCHAR(255) DEFAULT NULL,
    "verifyEmailTokenExpiry" TIMESTAMPTZ DEFAULT NULL,
    
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for users table
CREATE INDEX "idxUsersEmail" ON "users"("email");
CREATE INDEX "idxUsersResetToken" ON "users"("resetPassToken") WHERE "resetPassToken" IS NOT NULL;
CREATE INDEX "idxUsersVerifyToken" ON "users"("verifyEmailToken") WHERE "verifyEmailToken" IS NOT NULL;

-- 2. OAuth Connections Table
CREATE TABLE "userOauthConnections" (

    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,

    "provider" VARCHAR(50) NOT NULL, 
    "providerUserId" VARCHAR(255) NOT NULL, 
    "providerUsername" VARCHAR(255) NOT NULL,

    -- Provider Tokens to act on behalf of the user to 
    -- access their private/public repositories.
    "providerAccessToken" TEXT NOT NULL, 
    "providerRefreshToken" TEXT,         
    "providerAccessTokenExpiresAt" TIMESTAMPTZ,

    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Ensures a single user record cannot link the same provider twice 
    -- (e.g., prevents a user from linking two different GitHub accounts to their one Deploify account).
    CONSTRAINT "uniqueUserProvider" UNIQUE ("userId", "provider"),

    -- Ensures that a single social account (e.g., one specific GitHub account) 
    -- cannot be claimed by two different users
    CONSTRAINT "uniqueProviderUserId" UNIQUE ("provider", "providerUserId")
);

-- Indexes for userOauthConnections table
CREATE INDEX "idxOauthProviderUser" ON "userOauthConnections"("provider", "providerUserId");

-- 3. User Sessions Table
CREATE TABLE "userSessions" (

    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "refreshToken" TEXT UNIQUE NOT NULL, 

    "userAgent" TEXT, 
    "clientIp" INET,
    
    "isRevoked" BOOLEAN NOT NULL DEFAULT FALSE,

    "expiresAt" TIMESTAMPTZ NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for userSessions table
CREATE INDEX "idxSessionsRefreshToken" ON "userSessions"("refreshToken") WHERE "isRevoked" = FALSE;
CREATE INDEX "idxSessionsUserId" ON "userSessions"("userId");