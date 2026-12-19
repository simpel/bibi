-- Single-use assistant approval tokens across web processes (apps/mcp approval flow, ADR 0007).
-- Expand only: a new table.

-- CreateTable
CREATE TABLE "ConsumedApprovalToken" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "tokenId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdBy" TEXT,

    CONSTRAINT "ConsumedApprovalToken_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ConsumedApprovalToken_tokenId_key" ON "ConsumedApprovalToken"("tokenId");

-- CreateIndex
CREATE INDEX "ConsumedApprovalToken_organizationId_expiresAt_idx" ON "ConsumedApprovalToken"("organizationId", "expiresAt");
