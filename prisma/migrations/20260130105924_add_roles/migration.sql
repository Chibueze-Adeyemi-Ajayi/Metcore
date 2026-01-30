-- CreateEnum
CREATE TYPE "ProjectRole" AS ENUM ('OWNER', 'ADMIN', 'MEMBER');

-- AlterTable
ALTER TABLE "project_members" ADD COLUMN     "role" "ProjectRole" NOT NULL DEFAULT 'MEMBER';
