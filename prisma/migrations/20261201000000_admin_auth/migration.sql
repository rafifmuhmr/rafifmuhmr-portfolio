-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "portfolio_admin";

-- CreateTable
CREATE TABLE "portfolio_admin"."user" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "image" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "username" TEXT,
    "displayUsername" TEXT,
    "twoFactorEnabled" BOOLEAN DEFAULT false,

    CONSTRAINT "user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portfolio_admin"."session" (
    "id" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "token" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "userId" TEXT NOT NULL,

    CONSTRAINT "session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portfolio_admin"."account" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "accessToken" TEXT,
    "refreshToken" TEXT,
    "idToken" TEXT,
    "accessTokenExpiresAt" TIMESTAMP(3),
    "refreshTokenExpiresAt" TIMESTAMP(3),
    "scope" TEXT,
    "password" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portfolio_admin"."verification" (
    "id" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "verification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portfolio_admin"."twoFactor" (
    "id" TEXT NOT NULL,
    "secret" TEXT NOT NULL,
    "backupCodes" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "verified" BOOLEAN DEFAULT true,
    "failedVerificationCount" INTEGER DEFAULT 0,
    "lockedUntil" TIMESTAMP(3),

    CONSTRAINT "twoFactor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portfolio_admin"."rateLimit" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL,
    "lastRequest" BIGINT NOT NULL,

    CONSTRAINT "rateLimit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_email_key" ON "portfolio_admin"."user"("email");

-- CreateIndex
CREATE UNIQUE INDEX "user_username_key" ON "portfolio_admin"."user"("username");

-- CreateIndex
CREATE UNIQUE INDEX "session_token_key" ON "portfolio_admin"."session"("token");

-- CreateIndex
CREATE INDEX "session_userId_idx" ON "portfolio_admin"."session"("userId");

-- CreateIndex
CREATE INDEX "account_userId_idx" ON "portfolio_admin"."account"("userId");

-- CreateIndex
CREATE INDEX "verification_identifier_idx" ON "portfolio_admin"."verification"("identifier");

-- CreateIndex
CREATE INDEX "twoFactor_secret_idx" ON "portfolio_admin"."twoFactor"("secret");

-- CreateIndex
CREATE INDEX "twoFactor_userId_idx" ON "portfolio_admin"."twoFactor"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "rateLimit_key_key" ON "portfolio_admin"."rateLimit"("key");

-- AddForeignKey
ALTER TABLE "portfolio_admin"."session" ADD CONSTRAINT "session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "portfolio_admin"."user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_admin"."account" ADD CONSTRAINT "account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "portfolio_admin"."user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_admin"."twoFactor" ADD CONSTRAINT "twoFactor_userId_fkey" FOREIGN KEY ("userId") REFERENCES "portfolio_admin"."user"("id") ON DELETE CASCADE ON UPDATE CASCADE;


REVOKE ALL ON SCHEMA "portfolio_admin" FROM PUBLIC;
REVOKE ALL ON ALL TABLES IN SCHEMA "portfolio_admin" FROM PUBLIC;
ALTER TABLE "portfolio_admin"."user" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "portfolio_admin"."session" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "portfolio_admin"."account" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "portfolio_admin"."verification" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "portfolio_admin"."twoFactor" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "portfolio_admin"."rateLimit" ENABLE ROW LEVEL SECURITY;
