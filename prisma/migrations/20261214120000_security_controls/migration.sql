ALTER TABLE "User" ADD COLUMN "adminTotpLastStep" BIGINT;
ALTER TABLE "Session" ADD COLUMN "adminAuthVersion" TEXT;
CREATE TABLE "SecurityRateLimit" (
    "key" TEXT NOT NULL PRIMARY KEY,
    "count" INTEGER NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL
);
CREATE INDEX "SecurityRateLimit_expiresAt_idx" ON "SecurityRateLimit"("expiresAt");
ALTER TABLE "Payment" ADD COLUMN "candidateRef" TEXT;
UPDATE "Payment" SET "candidateRef" = COALESCE("gatewayRef", "refId"::text), "gatewayRef" = NULL, "refId" = NULL WHERE "status" <> 'PAID';
