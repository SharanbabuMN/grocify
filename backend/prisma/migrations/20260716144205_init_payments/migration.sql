/*
  Warnings:

  - You are about to drop the column `created_by` on the `payments` table. All the data in the column will be lost.
  - You are about to drop the column `payment_date` on the `payments` table. All the data in the column will be lost.
  - You are about to drop the column `payment_provider_id` on the `payments` table. All the data in the column will be lost.
  - You are about to drop the column `paypal_order_id` on the `payments` table. All the data in the column will be lost.
  - You are about to drop the column `provider_response` on the `payments` table. All the data in the column will be lost.
  - You are about to drop the column `reference_number` on the `payments` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `payments` table. All the data in the column will be lost.
  - You are about to drop the `payment_providers` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[payment_number]` on the table `payments` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `account_id` to the `payments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `payment_method` to the `payments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `payment_number` to the `payments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `store_id` to the `payments` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('CASH', 'UPI', 'PAYPAL');

-- CreateEnum
CREATE TYPE "PaymentLinkStatus" AS ENUM ('PENDING', 'EXPIRED', 'COMPLETED');

-- DropForeignKey
ALTER TABLE "payments" DROP CONSTRAINT "payments_payment_provider_id_fkey";

-- DropIndex
DROP INDEX "payments_payment_date_idx";

-- DropIndex
DROP INDEX "payments_status_idx";

-- AlterTable
ALTER TABLE "payments" DROP COLUMN "created_by",
DROP COLUMN "payment_date",
DROP COLUMN "payment_provider_id",
DROP COLUMN "paypal_order_id",
DROP COLUMN "provider_response",
DROP COLUMN "reference_number",
DROP COLUMN "status",
ADD COLUMN     "account_id" UUID NOT NULL,
ADD COLUMN     "currency" TEXT NOT NULL DEFAULT 'INR',
ADD COLUMN     "gateway_reference" TEXT,
ADD COLUMN     "gateway_response" JSONB,
ADD COLUMN     "payment_method" "PaymentMethod" NOT NULL,
ADD COLUMN     "payment_number" TEXT NOT NULL,
ADD COLUMN     "payment_reference" TEXT,
ADD COLUMN     "payment_status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "received_at" TIMESTAMP(3),
ADD COLUMN     "received_by" UUID,
ADD COLUMN     "remarks" TEXT,
ADD COLUMN     "store_id" UUID NOT NULL;

-- DropTable
DROP TABLE "payment_providers";

-- CreateTable
CREATE TABLE "payment_links" (
    "id" UUID NOT NULL,
    "customer_id" UUID NOT NULL,
    "payment_id" UUID NOT NULL,
    "paypal_order_id" TEXT,
    "paypal_approval_url" TEXT,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "status" "PaymentLinkStatus" NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payment_links_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "payments_payment_number_key" ON "payments"("payment_number");

-- CreateIndex
CREATE INDEX "payments_payment_number_idx" ON "payments"("payment_number");

-- CreateIndex
CREATE INDEX "payments_created_at_idx" ON "payments"("created_at");

-- CreateIndex
CREATE INDEX "payments_payment_status_idx" ON "payments"("payment_status");

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "stores"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_received_by_fkey" FOREIGN KEY ("received_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_links" ADD CONSTRAINT "payment_links_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_links" ADD CONSTRAINT "payment_links_payment_id_fkey" FOREIGN KEY ("payment_id") REFERENCES "payments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
