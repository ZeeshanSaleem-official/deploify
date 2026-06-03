CREATE TABLE "userDatabases" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    
    "engine" VARCHAR(50) NOT NULL,
    "dbName" VARCHAR(255) NOT NULL,
    "connectionUrl" TEXT NOT NULL,
    
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX "idxUserDatabasesUserId" ON "userDatabases"("userId");
