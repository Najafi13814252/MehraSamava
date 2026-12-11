-- CreateEnum
CREATE TYPE "PaymentProvider" AS ENUM ('MEHRA', 'ONLINE');

-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "provider" "PaymentProvider" NOT NULL DEFAULT 'MEHRA';
