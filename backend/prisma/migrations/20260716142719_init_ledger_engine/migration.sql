/*
  Warnings:

  - You are about to drop the column `balance_after_transaction` on the `ledger_entries` table. All the data in the column will be lost.
  - You are about to drop the column `created_by` on the `ledger_entries` table. All the data in the column will be lost.
  - You are about to drop the column `credit_account_id` on the `ledger_entries` table. All the data in the column will be lost.
  - You are about to drop the column `updated_at` on the `ledger_entries` table. All the data in the column will be lost.
  - You are about to drop the `credit_accounts` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `account_id` to the `ledger_entries` table without a default value. This is not possible if the table is not empty.
  - Added the required column `balance_after` to the `ledger_entries` table without a default value. This is not possible if the table is not empty.
  - Added the required column `balance_before` to the `ledger_entries` table without a default value. This is not possible if the table is not empty.
  - Added the required column `performed_by` to the `ledger_entries` table without a default value. This is not possible if the table is not empty.
  - Added the required column `store_id` to the `ledger_entries` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "AccountType" AS ENUM ('CREDIT', 'WALLET', 'LOAN', 'STORE_CREDIT');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "TransactionType" ADD VALUE 'OPENING_BALANCE';
ALTER TYPE "TransactionType" ADD VALUE 'INTEREST';

-- DropForeignKey
ALTER TABLE "credit_accounts" DROP CONSTRAINT "credit_accounts_customer_id_fkey";

-- DropForeignKey
ALTER TABLE "ledger_entries" DROP CONSTRAINT "ledger_entries_credit_account_id_fkey";

-- AlterTable
ALTER TABLE "ledger_entries" DROP COLUMN "balance_after_transaction",
DROP COLUMN "created_by",
DROP COLUMN "credit_account_id",
DROP COLUMN "updated_at",
ADD COLUMN     "account_id" UUID NOT NULL,
ADD COLUMN     "balance_after" DECIMAL(12,2) NOT NULL,
ADD COLUMN     "balance_before" DECIMAL(12,2) NOT NULL,
ADD COLUMN     "performed_by" UUID NOT NULL,
ADD COLUMN     "store_id" UUID NOT NULL;

-- DropTable
DROP TABLE "credit_accounts";

-- CreateTable
CREATE TABLE "accounts" (
    "id" UUID NOT NULL,
    "customer_id" UUID NOT NULL,
    "store_id" UUID NOT NULL,
    "account_type" "AccountType" NOT NULL DEFAULT 'CREDIT',
    "balance" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "status" "CustomerStatus" NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "accounts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "accounts_customer_id_key" ON "accounts"("customer_id");

-- CreateIndex
CREATE INDEX "ledger_entries_account_id_idx" ON "ledger_entries"("account_id");

-- AddForeignKey
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "stores"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ledger_entries" ADD CONSTRAINT "ledger_entries_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ledger_entries" ADD CONSTRAINT "ledger_entries_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "stores"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ledger_entries" ADD CONSTRAINT "ledger_entries_performed_by_fkey" FOREIGN KEY ("performed_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
