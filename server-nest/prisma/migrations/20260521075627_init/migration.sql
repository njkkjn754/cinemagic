-- DropIndex
DROP INDEX "Log_createdAt_idx";

-- DropIndex
DROP INDEX "Log_level_idx";

-- AlterTable
ALTER TABLE "Log" ALTER COLUMN "level" DROP DEFAULT;
