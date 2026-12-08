/*
  Warnings:

  - You are about to drop the column `lastSentAt` on the `OtpChallenge` table. All the data in the column will be lost.
  - You are about to drop the column `verifiedAt` on the `OtpChallenge` table. All the data in the column will be lost.
  - You are about to alter the column `mobile` on the `OtpChallenge` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(11)`.
  - You are about to alter the column `name` on the `OtpChallenge` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(100)`.
  - You are about to alter the column `name` on the `User` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(100)`.
  - You are about to alter the column `mobile` on the `User` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(11)`.

*/
-- AlterTable
ALTER TABLE "OtpChallenge" DROP COLUMN "lastSentAt",
DROP COLUMN "verifiedAt",
ADD COLUMN     "consumedAt" TIMESTAMP(3),
ADD COLUMN     "requestIp" VARCHAR(64),
ALTER COLUMN "mobile" SET DATA TYPE VARCHAR(11),
ALTER COLUMN "name" SET DATA TYPE VARCHAR(100);

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "name" SET DATA TYPE VARCHAR(100),
ALTER COLUMN "mobile" SET DATA TYPE VARCHAR(11);

-- CreateIndex
CREATE INDEX "OtpChallenge_expiresAt_idx" ON "OtpChallenge"("expiresAt");
