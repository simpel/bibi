-- ADR 0124: customers answer quotes by link, and the brand moves to the organization.
-- Expand step (ADR 0013): BookingPage's logoKey, coverKey, accentColor, contactPhone and
-- contactEmail stay until a later release; nothing reads or writes them after this one.

-- AlterEnum
ALTER TYPE "AcceptanceMethod" ADD VALUE 'CUSTOMER_LINK';
ALTER TYPE "NotificationKind" ADD VALUE 'QUOTE_ANSWERED';
ALTER TYPE "QuoteStatus" ADD VALUE 'CHANGES_REQUESTED';
ALTER TYPE "StatusEvent" ADD VALUE 'QUOTE_CHANGES_REQUESTED';

-- AlterTable: validity and brand on the organization
ALTER TABLE "OrganizationProfile" ADD COLUMN "accentColor" TEXT,
ADD COLUMN "coverKey" TEXT,
ADD COLUMN "logoKey" TEXT,
ADD COLUMN "quoteValidityDays" INTEGER NOT NULL DEFAULT 7;
ALTER TABLE "OrganizationProfile" ADD CONSTRAINT "OrganizationProfile_quoteValidityDays_range"
  CHECK ("quoteValidityDays" BETWEEN 1 AND 90);

-- AlterTable: the customer's answer and the quote page
ALTER TABLE "Quote" ADD COLUMN "acceptedByName" TEXT,
ADD COLUMN "customerMessage" TEXT,
ADD COLUMN "publicToken" TEXT,
ADD COLUMN "reminderSentAt" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "Quote_publicToken_key" ON "Quote"("publicToken");

-- Backfill: every quote already sent gets a page token (43 base64url characters from two random
-- UUIDs, as `newPublicToken`'s shape), and is marked reminded so no customer gets a surprise
-- reminder about a quote that was sent outside Bibi.
UPDATE "Quote"
SET "publicToken" = rtrim(translate(encode(decode(
      replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', ''),
      'hex'), 'base64'), '+/', '-_'), '='),
    "reminderSentAt" = CURRENT_TIMESTAMP
WHERE "quoteStatus" <> 'DRAFT';

-- Backfill: the brand from the booking page; empty profile contact fields from the booking page.
INSERT INTO "OrganizationProfile" ("id", "organizationId", "updatedAt")
SELECT 'bp' || substr(md5(bp."organizationId"), 1, 22), bp."organizationId", CURRENT_TIMESTAMP
FROM "BookingPage" bp
WHERE NOT EXISTS (
  SELECT 1 FROM "OrganizationProfile" op WHERE op."organizationId" = bp."organizationId"
);

UPDATE "OrganizationProfile" op
SET "logoKey" = bp."logoKey",
    "coverKey" = bp."coverKey",
    "accentColor" = bp."accentColor",
    "contactPhone" = COALESCE(op."contactPhone", bp."contactPhone"),
    "contactEmail" = COALESCE(op."contactEmail", bp."contactEmail")
FROM "BookingPage" bp
WHERE bp."organizationId" = op."organizationId";
