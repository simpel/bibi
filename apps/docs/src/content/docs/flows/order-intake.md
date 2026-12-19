---
title: Order intake
description: How an order is created with its lines in one step, from a template or a message draft, and how versions and quotes snapshot it.
sidebar:
  order: 21
---

- Staff create an order and its lines in one command (`order.create`) or from a predefined order (`order.createFromTemplate`). All of it is created, or nothing.
- An order starts in the organization's entry status. Each line starts in the state the status grid gives its item type there. Creating an order is not a move, so no gate applies.
- Reading a pasted or inbound message into a draft (`orderDraft.fromMessage`) writes nothing. The result prefills the intake.
- The line is the booking. Order versions and quotes are snapshots of lines (ADR 0052, 0116), never the source of truth.

## Creating an order

```mermaid
sequenceDiagram
    autonumber
    participant S as Surface
    participant X as core execute()
    participant C as createWithLines()
    participant DB as Postgres and triggers
    participant E as external and followUp
    opt From a message
        S->>X: orderDraft.fromMessage (text or inboundMessageId)
        X-->>S: draft, each field with quote and guessed
    end
    S->>X: order.create (customer, contact, lines, intakeKey)
    X->>X: validate input, check order:write
    X->>C: handler
    C->>C: checkNewOrder (type, customer, contact, period, assignee, fields)
    C->>C: plan lines against entry status, hardCollisions
    alt hard collision
        C-->>X: CONFLICT with lines.index issues
    else clear
        C->>DB: insert order, status history, estimate, assignment
        C->>DB: insert each line with options, needs, add-ons
        DB->>DB: triggers set Order.statusId, Line.stateId, Occupancy
        C-->>X: order DTO
    end
    X->>DB: capture order version in the same transaction
    X->>E: generate title after commit, regenerate run sheets, notify assignee
    X-->>S: Result
```

1. `orderDraft.fromMessage` (`packages/core/src/features/order-draft/operations.ts`, `order:write`, query) reads a request with a model. Ids (customer, contact, package, needs) are matched by Bibi, never taken from the text. Each field carries `quote` and `guessed`. It returns `UNAVAILABLE` when no model is chosen.
2. `order.create` (`packages/core/src/features/order/write-operations.ts`, `order:write`) delegates to `createWithLines` (`packages/core/src/features/order/create-with-lines.ts`). Repeating a call with the same `intakeKey` returns the first order.
3. `checkNewOrder` (`packages/core/src/features/order/check-new-order.ts`) requires an `ORDER` type, an active customer, a contact at that customer, a valid desired period, a member as assignee and field values that match the type.
4. `hardCollisions` (`packages/core/src/features/order/plan/hard-collisions.ts`) plans the lines against the start status. A line whose hard start state would clash gives `CONFLICT` at `lines.<index>`. A soft overlap is prebooked. Nothing is written on conflict.
5. `insertOrder` (`packages/core/src/features/order/insert-order.ts`) takes the next reference number per organization, writes the first `OrderStatusChange` and the first estimate, and assigns the main assignee. `insertDraftLine` writes each line.
6. `runCommand` (`packages/core/src/operations/run-command.ts`) calls `captureChangedOrders` (`packages/core/src/features/order-version/capture-changed.ts`) in the same transaction. This captures an order version for any order whose lines or own row changed.
7. After the commit, `titleAfterCreate` (optional external) generates a title when none was given. The `followUp` runs `regenerateForOrder` and `notifyCreatedAssignee`.

## Predefined orders

`order.createFromTemplate` (`packages/core/src/features/order/create-from-template-operation.ts`) needs `order:write` and `orderTemplate:read`. It loads an `OrderTemplate` (order type, default fields, start status, lines) and creates the order for a customer and contact from `startsAt` and `headcount`. A template line without a quantity counts the headcount. It uses the same `createWithLines` path with `trigger: "TEMPLATE"` and the template's start status. A collision lists every blocking line and creates nothing.

## Business or private, buyer reference

- The customer has `buyerKind` (`BUSINESS` or `PRIVATE`) and `requiresBuyerReference`. An order may set its own `buyerKind`. Otherwise the order reads the customer's (`effectiveBuyerKind`).
- The effective buyer reference is the order's own, else its contact's, and the DTO says which (`buyerReferenceSource`). `effectiveReference` is in `packages/core/src/features/order/to-order-dto.ts` (ADR 0105).

## Versions and quotes

```mermaid
flowchart TD
    A["Command changes lines, alternative groups or order row"] --> B["captureChangedOrders"]
    B --> C["OrderVersion (collapses within 30 min per actor)"]
    D["quote.send"] --> E["deriveOrderLines"]
    E --> F["freezeLines: quote lines and totals"]
    F --> G["versionForQuote: seal a version"]
    G --> H["Quote is SENT, token set"]
    H --> I["moveOnQuoteEvent QUOTE_SENT"]
    H --> J["Customer or staff answer"]
    J -->|accept| K["moveOnQuoteEvent QUOTE_ACCEPTED"]
    J -->|decline or expire| L["quote closed"]
    C -.->|orderVersion.restore| M["order content restored"]
```

1. An order version is the order's content at one moment: lines with sub-lines, item, time, quantity, price overrides, note and fields, plus headcounts. It excludes status, line states and payments. Edits by one actor within `COLLAPSE_MS` (30 minutes) collapse into the newest version unless it is named, restored or sent as a quote (`packages/core/src/features/order-version/capture.ts`).
2. `orderVersion.list|get` need `program:read`. `orderVersion.name|restore` need `program:write` (`packages/core/src/features/order-version/operations.ts`).
3. `quote.send` (`packages/core/src/features/quote/send-operation.ts`, `quote:write`) needs a priced line with quantity and VAT, a validity within the organization's days and an order not in a closing status. It supersedes older `SENT` quotes, then `freezeLines` (`packages/core/src/features/quote/freeze-lines.ts`) writes the priced lines and totals as the quote's snapshot. Later line changes never touch it. The quote points at the sealed order version (`versionId`).
4. The customer email goes out after commit through the operation's `external`. `notify: false` skips it and staff share `quote.link`.
5. `moveOnQuoteEvent` (`packages/core/src/features/quote/move-on-event.ts`) moves the order into the status with the matching `event` flag when one exists and the organization allows the move. Other blockers fail the quote command.
6. `quote.accept` (staff) records acceptance. Accepting a superseded quote restores the order to the version it was sent as, using `orderVersion.restore`. The customer's own answers go through `quote.publicView|publicAccept|publicRequestChanges|publicDecline`, run as the system with the customer's permissions (`packages/core/src/features/quote/public-operations.ts`). Jobs `quote.sendReminders` and `quote.expireOverdue` are in `packages/core/src/features/quote/job-operations.ts`.

## From intake to payment handoff

```mermaid
flowchart LR
    A["Intake: order.create or createFromTemplate"] --> B["Order in entry status with lines"]
    B --> C{"Needs a quote?"}
    C -->|yes| D["quote.send, customer accepts"]
    C -->|no, predefined order| E["Staff move the order on"]
    D --> F["Order moves by QUOTE_ACCEPTED event"]
    E --> G["Payment and invoicing"]
    F --> G
    G --> H["See the payments flow"]
```

Payment and invoicing are described on the [payments](/flows/payments/) page. Payments and invoices never move an order (`docs/specs/orders-statuses-and-states.md`).

## Related

- ADR 0043 – The order: one record through organization-defined phases
- ADR 0052 – The line is the booking
- ADR 0054 – Domain history is owned data; workflow never stores facts
- ADR 0081 – Order intake: one page, packages or one-off, reviewed before Create
- ADR 0105 – The buyer's reference lives on the order, defaulted from the contact
- ADR 0116 – Order versions, restore and the superseded quote
- ADR 0124 – Customers answer quotes by link
- Specs: `docs/specs/order-intake.md`, `docs/specs/quotes.md`, `docs/specs/orders-statuses-and-states.md`
