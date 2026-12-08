/*
  Warnings:

  - You are about to drop the column `requestIp` on the `OtpCode` table. All the data in the column will be lost.
  - Added the required column `name` to the `OtpCode` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "OtpCode_requestIp_createdAt_idx";

-- AlterTable
ALTER TABLE "OtpCode" DROP COLUMN "requestIp",
ADD COLUMN     "name" TEXT NOT NULL;
