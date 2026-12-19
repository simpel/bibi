---
title: Table reservations
description: How guests, partner sites, staff and the assistant book restaurant tables, and how a reservation moves through its lifecycle.
sidebar:
  order: 40
---

- A `Reservation` is its own entity with a fixed lifecycle, not an order. Tables are seated elements of a dining layout, joined by `TableCombination`. A sitting (`DiningService`) opens bookable time and dated exceptions override it.
- Each table of a reservation gets a `TableHold`. A Postgres exclusion constraint (`packages/db/prisma/migrations/20270202000000_table_reservations/migration.sql`) refuses overlapping holds on one table. Blocks use the same table.
- Guests use the public booking page (`/book/<slug>/<room-slug>`) or the public API (`/api/public/v1`). Both run `systemOnly` core operations as SYSTEM, pinned to the organization by the page slug or the manage token.
- Staff and the assistant use the normal operations (`reservation:*`, `diningSetup:*`) on every surface, with parity. Guest operations are exempt from parity.

## Guest booking

```mermaid
sequenceDiagram
  participant G as "Guest browser"
  participant A as "createGuestReservationAction"
  participant T as "Turnstile (captcha)"
  participant R as "runGuestOperation"
  participant C as "core reservation.publicCreate"
  participant DB as "Postgres"
  participant M as "ReservationMailer"
  G->>A: slug, roomSlug, startsAt, partySize, booker fields
  A->>T: checkCaptcha (skipped when not configured)
  A->>R: pin { slug }, operation publicCreate
  R->>R: organizationOfPage(slug) published and ACTIVE
  R->>C: runGuest as SYSTEM with guest permissions
  C->>DB: lockRoom (advisory lock per room)
  C->>C: onlineSlot: sitting, pace, free tables
  C->>DB: create Reservation (state BOOKED, publicToken)
  C->>DB: writeHolds (TableHold per table)
  C->>DB: create ReservationRequirement counts
  C-->>A: token and reservation view
  C->>M: confirmation mail with manage link after commit
  A-->>G: token
```

1. `apps/web/src/features/guest-booking/actions.ts` checks the captcha (`server/turnstile.ts`) and calls `runGuestOperation` (`server/run-guest-operation.ts`) with `source: "WEB"`. The public REST path is `apps/web/src/app/api/public/v1/[...path]/route.ts` into `packages/api/src/public/create-public-rest-handler.ts` (no auth, open CORS, per-IP rate limit).
2. `organizationOfPage` / `organizationOfToken` (`packages/core/src/features/reservation/public-edge.ts`) pin the organization. An unknown slug or token is the same `NOT_FOUND` as a missing record. `runGuest` runs with `reservation:read|write`, `diningSetup:read`, `item:read`, `configuration:read` only.
3. `reservation.publicCreate` (`.../reservation/public-operations.ts`) checks that guest-supplied needs belong to lists the booking page offers, takes the room lock, evaluates the slot online (`evaluate.ts`, `plan-booking.ts`, `assign.ts`) and answers `CONFLICT` if it is taken.
4. It writes the `Reservation` with a `publicToken`, the holds (`holds.ts`) and the requirement counts, then mails the confirmation through `mailGuest` in the `external` step (`mail-message.ts`). A failed mail never fails the booking.
5. The manage page `/book/manage/<token>` reads, changes (`reservation.publicChange`) and cancels (`reservation.publicCancel`) by token. Both refuse with `CONFLICT` after `changeCutoffMinutes`; a change re-runs availability.

## Staff and assistant paths

```mermaid
flowchart LR
  S["Staff in web UI"] --> OP
  GQL["GraphQL / REST"] --> OP
  AI["Assistant via MCP /mcp (approval for writes)"] --> OP
  OP["core reservation.* and tableBlock.* operations"] --> PLAN["planBooking: warnings OUTSIDE_SITTING, OVER_PACE, ROOM_SOFT_HELD"]
  PLAN --> HOLD["TableHold per table (exclusion constraint)"]
  OP --> LIFE["state operations: seat, unseat, complete, markNoShow, cancel"]
  JOB["worker jobs"] -->|"reservation.sendReminders, reservation.eraseBookers"| OP2["core remindReservations, eraseReservationBookers"]
  GUEST["Public page or API (SYSTEM, guest permissions)"] --> PUB["reservation.public* operations"]
  PUB --> HOLD
```

1. Staff operations are in `packages/core/src/features/reservation/` (`write-operations.ts`, `state-operations.ts`, `read-operations.ts`); sittings, exceptions, combinations and the booking page live in the features `dining-room`, `dining-service`, `table-combination`, `table-block` and `booking-page`. Staff may book outside sittings and pace: they get warnings, while a table clash or a hard hold on the room is refused (`docs/specs/table-reservations.md`).
2. The assistant uses the same operations as MCP tools as the signed-in member, so writes need approval (ADR 0007).
3. A hard hold on the room and reservations block each other: the database trigger `room_reservations_guard` and the shared advisory lock cover both write paths (spec).
4. Worker jobs `reservation.sendReminders` (hourly) and `reservation.eraseBookers` (nightly, 90 days after the visit) are in [Background jobs](/flows/background-jobs/).

## Reservation lifecycle

```mermaid
stateDiagram-v2
  [*] --> BOOKED: created (staff, web or API)
  BOOKED --> SEATED: seat
  SEATED --> BOOKED: unseat (same day)
  SEATED --> COMPLETED: complete
  BOOKED --> NO_SHOW: markNoShow
  NO_SHOW --> BOOKED: revertNoShow
  BOOKED --> CANCELLED: cancel (guest or staff)
  PENDING_PAYMENT --> BOOKED: deposit paid
  PENDING_PAYMENT --> CANCELLED: cancel or timeout
  COMPLETED --> [*]
  CANCELLED --> [*]
```

- `state` is the lifecycle, `status` archives the row as elsewhere. New reservations start in `BOOKED` (`state @default(BOOKED)` in `packages/db/prisma/schema/reservation.prisma`).
- `PENDING_PAYMENT` exists in the enum but deposits are deferred (ADR 0119 decision 10), so nothing creates it yet.
- Cancel, no-show and erasure release the holds, completing keeps them (spec). Moves are guarded in `moveReservation` (`state-operations.ts`): a wrong source state is `CONFLICT`.

## Related

- ADR 0119 – Guests book restaurant tables themselves
- ADR 0007 – AI-first UX
- ADR 0003 – Parity architecture
- ADR 0032 – AuditLog retention and pseudonymisation
- `docs/specs/table-reservations.md`
- `docs/domain-model.md` (Reservations)
