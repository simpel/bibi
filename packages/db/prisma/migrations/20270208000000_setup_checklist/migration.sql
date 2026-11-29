-- Spec: setup-checklist. Manual marks on the setup checklist and the welcome flow's example
-- customer. Expand only: a new table and a nullable column.

-- CreateEnum
CREATE TYPE "SetupChecklistMarkKind" AS ENUM ('DONE', 'SKIPPED', 'HIDDEN');

-- CreateTable
CREATE TABLE "SetupChecklistMark" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "userId" TEXT,
    "step" TEXT NOT NULL,
    "mark" "SetupChecklistMarkKind" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT,

    CONSTRAINT "SetupChecklistMark_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SetupChecklistMark_organizationId_userId_idx" ON "SetupChecklistMark"("organizationId", "userId");

-- One mark per organization step and one per member and personal step (nulls are distinct, so
-- Prisma cannot say this; hand-written like the skill indexes).
CREATE UNIQUE INDEX "SetupChecklistMark_org_step_key" ON "SetupChecklistMark"("organizationId", "step") WHERE "userId" IS NULL;
CREATE UNIQUE INDEX "SetupChecklistMark_user_step_key" ON "SetupChecklistMark"("organizationId", "userId", "step") WHERE "userId" IS NOT NULL;

-- AlterTable
ALTER TABLE "OrganizationProfile" ADD COLUMN "exampleCustomerId" TEXT;

-- AddForeignKey
ALTER TABLE "OrganizationProfile" ADD CONSTRAINT "OrganizationProfile_exampleCustomerId_organizationId_fkey" FOREIGN KEY ("exampleCustomerId", "organizationId") REFERENCES "Customer"("id", "organizationId") ON DELETE RESTRICT ON UPDATE CASCADE;
