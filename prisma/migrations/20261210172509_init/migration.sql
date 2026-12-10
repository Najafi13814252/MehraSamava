/*
  Warnings:

  - You are about to drop the column `audioUrl` on the `Chapter` table. All the data in the column will be lost.
  - Added the required column `audioKey` to the `Chapter` table without a default value. This is not possible if the table is not empty.
  - Added the required column `audioName` to the `Chapter` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "Chapter_bookId_position_key";

-- AlterTable
ALTER TABLE "Book" ADD COLUMN     "durationSec" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "imageKey" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "isPublished" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "period" INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE "Chapter" DROP COLUMN "audioUrl",
ADD COLUMN     "audioKey" TEXT NOT NULL,
ADD COLUMN     "audioName" TEXT NOT NULL;

-- CreateIndex
CREATE INDEX "Chapter_bookId_position_idx" ON "Chapter"("bookId", "position");
