-- Drop what was never built: the WEB_FORM and SMS inbound channels, the PENDING_PAYMENT
-- reservation state (deferred deposits, ADR 0119 decision 10) and the column that only served it.
-- Hand-written: Postgres cannot drop enum values, so each type is replaced.
-- Contract step (ADR 0013): no code reads or writes these values any more.

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM "InboundMessage" WHERE "channel"::text IN ('WEB_FORM', 'SMS'))
     OR EXISTS (SELECT 1 FROM "InboundEndpoint" WHERE "channel"::text IN ('WEB_FORM', 'SMS')) THEN
    RAISE EXCEPTION 'Rows still use the WEB_FORM or SMS inbound channel';
  END IF;
  IF EXISTS (SELECT 1 FROM "Reservation" WHERE "state"::text = 'PENDING_PAYMENT') THEN
    RAISE EXCEPTION 'Reservations are still PENDING_PAYMENT';
  END IF;
  IF EXISTS (SELECT 1 FROM "Reservation" WHERE "paymentExpiresAt" IS NOT NULL) THEN
    RAISE EXCEPTION 'Reservations still have paymentExpiresAt set';
  END IF;
END $$;

-- InboundChannel
ALTER TYPE "InboundChannel" RENAME TO "InboundChannel_old";
CREATE TYPE "InboundChannel" AS ENUM ('EMAIL', 'API');
ALTER TABLE "InboundMessage" ALTER COLUMN "channel" TYPE "InboundChannel" USING "channel"::text::"InboundChannel";
ALTER TABLE "InboundEndpoint" ALTER COLUMN "channel" TYPE "InboundChannel" USING "channel"::text::"InboundChannel";
DROP TYPE "InboundChannel_old";

-- ReservationState
ALTER TABLE "Reservation" ALTER COLUMN "state" DROP DEFAULT;
ALTER TYPE "ReservationState" RENAME TO "ReservationState_old";
CREATE TYPE "ReservationState" AS ENUM ('BOOKED', 'SEATED', 'COMPLETED', 'CANCELLED', 'NO_SHOW');
ALTER TABLE "Reservation" ALTER COLUMN "state" TYPE "ReservationState" USING "state"::text::"ReservationState";
ALTER TABLE "Reservation" ALTER COLUMN "state" SET DEFAULT 'BOOKED';
DROP TYPE "ReservationState_old";

ALTER TABLE "Reservation" DROP COLUMN "paymentExpiresAt";
