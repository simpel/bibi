-- ADR 0124: the brand lives on OrganizationProfile. The booking page's copies are dropped in the
-- same release as the move (no customers yet, so no expand/contract step is needed).
ALTER TABLE "BookingPage" DROP COLUMN "logoKey",
DROP COLUMN "coverKey",
DROP COLUMN "accentColor",
DROP COLUMN "contactPhone",
DROP COLUMN "contactEmail";
