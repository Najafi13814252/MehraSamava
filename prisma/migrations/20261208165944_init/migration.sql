/*
  Warnings:

  - A unique constraint covering the columns `[mobile]` on the table `otps` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `name` to the `otps` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "otps_mobile_createdAt_idx";

-- AlterTable
ALTER TABLE "otps" ADD COLUMN     "name" TEXT NOT NULL,
ADD COLUMN     "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateIndex
CREATE UNIQUE INDEX "otps_mobile_key" ON "otps"("mobile");
