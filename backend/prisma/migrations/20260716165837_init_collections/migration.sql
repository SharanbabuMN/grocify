/*
  Warnings:

  - You are about to drop the column `customer_id` on the `reminders` table. All the data in the column will be lost.
  - You are about to drop the column `scheduled_at` on the `reminders` table. All the data in the column will be lost.
  - You are about to drop the column `type` on the `reminders` table. All the data in the column will be lost.
  - You are about to drop the `notifications` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `channel` to the `reminders` table without a default value. This is not possible if the table is not empty.
  - Added the required column `message` to the `reminders` table without a default value. This is not possible if the table is not empty.
  - Added the required column `schedule_id` to the `reminders` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "CollectionStatus" AS ENUM ('ACTIVE', 'PAID', 'OVERDUE', 'CLOSED');

-- CreateEnum
CREATE TYPE "QueueStatus" AS ENUM ('PENDING', 'PROCESSING', 'SENT', 'FAILED');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ReminderStatus" ADD VALUE 'QUEUED';
ALTER TYPE "ReminderStatus" ADD VALUE 'COMPLETED';
ALTER TYPE "ReminderStatus" ADD VALUE 'EXPIRED';

-- DropForeignKey
ALTER TABLE "notifications" DROP CONSTRAINT "notifications_customer_id_fkey";

-- DropForeignKey
ALTER TABLE "reminders" DROP CONSTRAINT "reminders_customer_id_fkey";

-- DropIndex
DROP INDEX "reminders_scheduled_at_idx";

-- AlterTable
ALTER TABLE "reminders" DROP COLUMN "customer_id",
DROP COLUMN "scheduled_at",
DROP COLUMN "type",
ADD COLUMN     "attempt" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "channel" "NotificationChannel" NOT NULL,
ADD COLUMN     "message" TEXT NOT NULL,
ADD COLUMN     "notification_id" UUID,
ADD COLUMN     "provider_response" JSONB,
ADD COLUMN     "schedule_id" UUID NOT NULL;

-- DropTable
DROP TABLE "notifications";

-- CreateTable
CREATE TABLE "collection_policies" (
    "id" UUID NOT NULL,
    "store_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "days_before_due" INTEGER,
    "days_after_due" INTEGER,
    "maximum_retries" INTEGER NOT NULL DEFAULT 3,
    "channel" "NotificationChannel" NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "collection_policies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "collection_schedules" (
    "id" UUID NOT NULL,
    "customer_id" UUID NOT NULL,
    "sale_id" UUID NOT NULL,
    "payment_id" UUID,
    "due_date" TIMESTAMP(3) NOT NULL,
    "next_reminder_at" TIMESTAMP(3),
    "status" "CollectionStatus" NOT NULL DEFAULT 'ACTIVE',
    "last_reminder_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "collection_schedules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification_queue" (
    "id" UUID NOT NULL,
    "customer_id" UUID NOT NULL,
    "type" TEXT NOT NULL,
    "recipient" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "scheduled_at" TIMESTAMP(3) NOT NULL,
    "status" "QueueStatus" NOT NULL DEFAULT 'PENDING',
    "retry_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "notification_queue_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "collection_schedules_status_idx" ON "collection_schedules"("status");

-- CreateIndex
CREATE INDEX "collection_schedules_due_date_idx" ON "collection_schedules"("due_date");

-- CreateIndex
CREATE INDEX "collection_schedules_next_reminder_at_idx" ON "collection_schedules"("next_reminder_at");

-- CreateIndex
CREATE INDEX "notification_queue_status_idx" ON "notification_queue"("status");

-- CreateIndex
CREATE INDEX "notification_queue_scheduled_at_idx" ON "notification_queue"("scheduled_at");

-- AddForeignKey
ALTER TABLE "collection_policies" ADD CONSTRAINT "collection_policies_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "stores"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collection_schedules" ADD CONSTRAINT "collection_schedules_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collection_schedules" ADD CONSTRAINT "collection_schedules_sale_id_fkey" FOREIGN KEY ("sale_id") REFERENCES "credit_sales"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reminders" ADD CONSTRAINT "reminders_schedule_id_fkey" FOREIGN KEY ("schedule_id") REFERENCES "collection_schedules"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reminders" ADD CONSTRAINT "reminders_notification_id_fkey" FOREIGN KEY ("notification_id") REFERENCES "notification_queue"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_queue" ADD CONSTRAINT "notification_queue_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
