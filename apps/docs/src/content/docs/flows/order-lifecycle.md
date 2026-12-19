---
title: Order lifecycle
description: How an order moves through the organization's own statuses, what gates and the status grid do to its lines, and how holds are kept.
sidebar:
  order: 20
---

- Statuses are organization data with generic flags (`entry`, `closes`, `invoiceable`, `tasks`, `event`). Code never knows a status by name.
- One command changes status: `order.changeStatus`. It checks the move rule, the gates on the target and the line moves the status grid implies, then either changes everything or nothing (`CONFLICT` lists every blocker).
- Each line has a state (from its item type). Hold kind (`NONE`, `SOFT`, `HARD`) lives on the state. Availability is a database projection of line state, not application code.
- Movement is free by default. Only `pipeline:write` (admin) edits the flow. Boards are views and use `board:*`.

## Status model

Generic flags, no domain words. `restrictsNext` limits which rows of `OrderStatusTransition` are allowed out of a status.

```mermaid
stateDiagram-v2
    [*] --> Entry: order created
    Entry: Status with entry flag
    Working: Any other status
    Event: Status with event flag
    Closed: Status with closes flag
    Entry --> Working: order.changeStatus
    Working --> Working: order.changeStatus
    Working --> Event: quote event only
    Entry --> Event: quote event only
    Event --> Working: order.changeStatus
    Working --> Closed: lines released
    Entry --> Closed: lines released
    Event --> Closed: lines released
    Closed --> [*]: no move leaves
```

Which arrows exist is data. A free status allows any target. A status with `restrictsNext` allows only its listed transitions. Gates are checked on the target of each arrow.

## Status move

```mermaid
sequenceDiagram
    autonumber
    participant S as Surface (web, GraphQL, REST, MCP)
    participant X as core execute()
    participant M as moveOrder()
    participant P as planLineMoves()
    participant DB as Postgres and triggers
    participant F as followUp
    S->>X: order.changeStatus (orderId, statusId, reason?)
    X->>X: validate input, check order:write
    X->>M: handler
    M->>M: loadMoveRule (allowed, gates)
    M->>P: grid cells of target for non-overridden lines
    P-->>M: line moves and blockers
    alt any blocker
        M-->>X: CONFLICT with every issue
    else clear
        M->>DB: LineStateChange per line, closing status releases all
        M->>DB: insert OrderStatusChange
        DB->>DB: triggers set Order.statusId and Line.stateId
        DB->>DB: trigger re-derives Occupancy holds
        M-->>X: order DTO and audit change
    end
    X->>F: regenerate run sheets, notify everyone on the order
    X-->>S: Result
```

1. `order.changeStatus` (`packages/core/src/features/order/change-status-operation.ts`) requires `order:write` and loads the order and the target status. It delegates to `moveOrder`.
2. `moveOrder` (`packages/core/src/features/order/move-order.ts`) refuses a move to the current status. `loadMoveRule` (`packages/core/src/features/order-status/move-rule.ts`) returns whether the move is allowed and the gates: those into the target from any status plus those from the current one (ADR 0076).
3. `statusBlockers` (`packages/core/src/features/order/status-rules.ts`) lists every blocker: a closing start status, a disallowed move, a target with an `event` entered by hand, and unmet gates. Gates: `REASON` needs `reason`, `ASSIGNEE` a main assignee, `ACCEPTED_QUOTE` an accepted quote.
4. `planLineMoves` (`packages/core/src/features/order/plan-line-moves.ts`) reads the status grid (`StatusStateRule`, one cell per status and item type). Lines that are not `stateOverridden` and whose cell differs from their state move to the cell's state. An empty cell keeps the state. `lineMoveBlockers` (`packages/core/src/features/line/line-move-check.ts`) blocks a transition the type forbids, a second hard option in an alternative group, and a hard hold collision.
5. A closing target skips the grid. `applyClosing` (`packages/core/src/features/order/cancellation.ts`) releases every line.
6. `applyLineState` (`packages/core/src/features/line/line-state.ts`) writes one `LineStateChange` per line, hard-hold moves last. `recordStatusChange` (`packages/core/src/features/order/status-history.ts`) appends `OrderStatusChange` with `trigger` `MANUAL`, `QUOTE_EVENT`, `TEMPLATE` or `SYSTEM`.
7. `domain_history.sql` (`packages/db/sql/domain_history.sql`) sets `Order.statusId` and `Line.stateId` on those inserts. A stale insert fails with `history_stale`, and any other write to those columns fails with `history_projection_only`.
8. After commit, `followUp` runs `regenerateForOrder` and `notifyStatusChanged`. A failure is logged and never undoes the move (ADR 0092).

A manual move notifies everyone on the order. A move made by a quote event runs nested and does not notify yet (`docs/specs/orders-statuses-and-states.md`).

## Line state overrides

`line.changeState` (`packages/core/src/features/line/change-state-operation.ts`, `program:write`) sets one line to any allowed state with the same hold checks and marks it `stateOverridden`. Status moves then skip it. `line.followStatus` clears the flag and applies the current status's cell. Closing statuses still release it.

## Holds and availability

```mermaid
flowchart TD
    A["LineStateChange insert"] --> B["trigger sets Line.stateId"]
    B --> C["sync_line_occupancy.sql"]
    C --> D{"state hold"}
    D -->|NONE or released| E["no Occupancy row"]
    D -->|SOFT| F["soft HOLD rows, may overlap"]
    D -->|HARD| G["blocking HOLD, SETUP, TEARDOWN rows"]
    G --> H{"overlap on one item"}
    H -->|yes| I["line_occupancy_conflict, CONFLICT"]
    H -->|no| J["committed"]
    K["Item demand allocation"] --> C
```

1. A line's `Occupancy` rows (`HOLD`, `SETUP`, `TEARDOWN`) are derived by `packages/db/sql/sync_line_occupancy.sql`. Triggers fire on `Line`, `ItemState`, `Order` (status), `OrderStatus` (`closes`), `LineAllocation` and `ItemDemand`, among others (ADR 0053, `packages/db/CLAUDE.md`). Application code never writes them. Only manual blocks (`packages/core/src/features/occupancy/write-operations.ts`) and task holds do.
2. Hard holds, setup, maintenance and internal blocks never overlap on one item. Soft holds may overlap and there is no queue or rank. The calendar shows "held since" (the latest `LineStateChange.changedAt`) and a human decides.
3. Setup and teardown buffers come from `effectiveBuffers` (`packages/core/src/shared/buffers.ts`). The SQL applies the same rule, so both change together (ADR 0059).
4. Demands: `syncAllocations` (`packages/core/src/features/line-allocation/sync-allocations.ts`) is the only writer of a line's `LineAllocation` slots. A filled allocation holds its unit through the same trigger (ADR 0059).
5. `lineMoveBlockers` pre-checks hard-hold collisions in core so a status move can list them. The trigger remains the final guard.

## Hold expiry

1. One date per order: `Order.holdsUntil`. It applies to lines whose state has `expires`.
2. The worker job `order.expireHolds` (`apps/worker/src/jobs/expire-order-holds.ts`) runs every 15 minutes (`*/15 * * * *`). For each organization it executes `order.expireHolds` as the system actor.
3. `order.expireHolds` (`packages/core/src/features/order/expire-holds-operation.ts`) loads lines on active orders whose `holdsUntil` has passed and whose state `expires`. It claims each line, then moves it to its item type's `expiryStateId` with `applyLineState` and `trigger: "EXPIRY"`. The order's status does not change. Types without an expiry state keep their lines.

## Permissions

- `order.changeStatus`: `order:write`.
- Statuses, gates, transitions and the grid: `pipeline:write` (admin). Reading: `pipeline:read`. Archiving a status: `pipeline:delete` (`packages/core/src/features/order-status/`).
- Boards (`board.*`) are views and need `board:read`. Dropping a card calls `order.changeStatus` with the usual checks (`docs/specs/boards.md`).

## Related

- ADR 0043 – The order: one record through organization-defined phases
- ADR 0044 – Line states, the phase grid and guided setup
- ADR 0053 – Holds are a database projection of line state
- ADR 0054 – Domain history is owned data; workflow never stores facts
- ADR 0059 – Capabilities, demands, allocations and buffers
- ADR 0067 – Order statuses, boards with phases as columns, and gates on transitions
- ADR 0076 – Free status movement by default and an admin-only flow
- ADR 0092 – Sheets become work orders
- Specs: `docs/specs/orders-statuses-and-states.md`, `docs/specs/boards.md`
