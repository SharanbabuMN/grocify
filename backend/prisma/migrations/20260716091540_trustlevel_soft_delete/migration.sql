-- AlterTable
ALTER TABLE "trust_levels" ADD COLUMN     "deleted_at" TIMESTAMP(3),
ADD COLUMN     "deleted_by" UUID;
