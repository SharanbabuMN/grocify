/*
  Warnings:

  - You are about to drop the column `credit_amount` on the `credit_sales` table. All the data in the column will be lost.
  - You are about to drop the column `amount` on the `override_logs` table. All the data in the column will be lost.
  - You are about to drop the column `new_limit` on the `override_logs` table. All the data in the column will be lost.
  - You are about to drop the column `old_limit` on the `override_logs` table. All the data in the column will be lost.
  - Added the required column `account_id` to the `credit_sales` table without a default value. This is not possible if the table is not empty.
  - Added the required column `store_id` to the `credit_sales` table without a default value. This is not possible if the table is not empty.
  - Added the required column `amount_exceeded` to the `override_logs` table without a default value. This is not possible if the table is not empty.
  - Added the required column `new_outstanding` to the `override_logs` table without a default value. This is not possible if the table is not empty.
  - Added the required column `old_available_credit` to the `override_logs` table without a default value. This is not possible if the table is not empty.
  - Added the required column `sale_id` to the `override_logs` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "CreditSaleStatus" AS ENUM ('PENDING', 'APPROVED', 'CANCELLED', 'REVERSED');

-- AlterTable
ALTER TABLE "credit_sales" DROP COLUMN "credit_amount",
ADD COLUMN     "account_id" UUID NOT NULL,
ADD COLUMN     "status" "CreditSaleStatus" NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "store_id" UUID NOT NULL;

-- AlterTable
ALTER TABLE "override_logs" DROP COLUMN "amount",
DROP COLUMN "new_limit",
DROP COLUMN "old_limit",
ADD COLUMN     "amount_exceeded" DECIMAL(12,2) NOT NULL,
ADD COLUMN     "new_outstanding" DECIMAL(12,2) NOT NULL,
ADD COLUMN     "old_available_credit" DECIMAL(12,2) NOT NULL,
ADD COLUMN     "sale_id" UUID NOT NULL;

-- CreateTable
CREATE TABLE "credit_sale_items" (
    "id" UUID NOT NULL,
    "sale_id" UUID NOT NULL,
    "product_name" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unit_price" DECIMAL(12,2) NOT NULL,
    "total" DECIMAL(12,2) NOT NULL,

    CONSTRAINT "credit_sale_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "credit_sales_status_idx" ON "credit_sales"("status");

-- AddForeignKey
ALTER TABLE "credit_sales" ADD CONSTRAINT "credit_sales_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "credit_sales" ADD CONSTRAINT "credit_sales_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "stores"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "credit_sale_items" ADD CONSTRAINT "credit_sale_items_sale_id_fkey" FOREIGN KEY ("sale_id") REFERENCES "credit_sales"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "override_logs" ADD CONSTRAINT "override_logs_sale_id_fkey" FOREIGN KEY ("sale_id") REFERENCES "credit_sales"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
