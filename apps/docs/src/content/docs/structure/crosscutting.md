---
title: Cross-cutting concepts
description: The operation model, errors, logging, time, single source of truth, i18n and the configurable domain.
sidebar:
  order: 5
---

- Everything that reads or changes data is a core operation: Zod in and out, a permission, a handler, run only through `execute`.
- Errors are typed `AppError` values returned as `Result`, mapped once per surface.
- Every call is logged once (system log) and every successful command audited (`AuditLog`), joined by `requestId`.
- Time, ownership of data, language and the domain model each have one rule that all packages follow.

## The operation model

```mermaid
sequenceDiagram
  participant S as Surface (web, REST, GraphQL, MCP, job)
  participant E as execute
  participant A as authorize
  participant H as handler (one transaction)
  participant X as external, followUp, afterCommit
  participant L as System log
  S->>E: operation, input, context
  E->>E: parse input with Zod
  E->>A: permission feature:action
  A-->>E: allowed or FORBIDDEN
  E->>H: handler with scoped db
  H-->>E: Result, output validated, AuditLog rows written
  Note over H,E: commit or roll back together
  E->>X: after commit only
  X-->>E: failures logged, never undo the command
  E->>L: one line completed, rejected or failed
  E-->>S: Result
```

- Defined once with `defineOperation` (`packages/core/src/operations/define-operation.ts`), named `<entity>.<verb>`, and exposed by every adapter in the same change (ADR 0003).
- `execute` (`packages/core/src/operations/execute.ts`): parse input, `authorize`, run the query or command, then for commands `runExternal`, `runFollowUp`, `runAfterCommit`. A command's handler, output validation and audit rows share one transaction (`run-command.ts`).
- Calls to the outside world go in the operation's `external`, run only after commit, never in the handler (ADR 0058). Internal work that follows a command goes in `followUp` (ADR 0092).
- `context.db` is `scopedDb`: it forces `organizationId`, hides archived rows and fails closed for unlisted models (`packages/db/CLAUDE.md`).
- The AI actor's commands need human approval: the MCP tool returns `approval_required` and the web app confirms as the user; audit rows carry `actor=ai|user` and the conversation id (ADR 0007).
- `systemOnly` operations (provider signals, worker jobs, public pay and booking pages) are refused for every other actor and never listed on a surface.
- Platform operations (`packages/core/src/platform/`) follow the same chain but exist only in the web app's platform area (ADR 0015).

## Errors

- `AppError` codes: `NOT_FOUND`, `FORBIDDEN`, `UNAUTHENTICATED`, `VALIDATION`, `CONFLICT`, `INTERNAL`, `UNAVAILABLE`; helpers in `packages/core/src/shared/errors.ts`, `Result` in `packages/core/src/errors/result.ts`.
- One mapper per surface: `toHttpStatus`, `toGraphqlExtensions`, `toMcpError` (`packages/core/src/errors/`).
- `FORBIDDEN` means a missing capability only; another user's data is `NOT_FOUND`, so existence does not leak.

## Logging and request context

```mermaid
flowchart LR
  entry["Entry point<br/>withRequestLogging or runWithLogContext"] --> ctx["Log context<br/>requestId, surface"]
  ctx --> auth["resolveExecuteContext<br/>adds organizationId, userId, actorType"]
  auth --> exec["execute"]
  exec -->|"one line per call"| sys["System log (pino)"]
  exec -->|"successful commands, same transaction"| audit[("AuditLog")]
  sys --> stdout["stdout"]
  sys --> pg[("SystemLog in Postgres")]
  sys --> bs["Better Stack (optional)"]
  ctx -.->|"x-request-id passed to MCP"| exec
```

- `@bibi/logger` is the only way to log; `console.*` is forbidden. Events are stable `<area>.<event>` names; input and output are never logged and emails are masked (`packages/logger/CLAUDE.md`).
- Every HTTP entry point is wrapped in `withRequestLogging({ surface, handler })`; CLI and jobs run in `runWithLogContext`. An incoming valid `x-request-id` is reused, so chat, MCP and core share one id.
- `AuditLog` (business trail, transactional) and the system log join on `requestId`. Domain history never comes from `AuditLog` (ADR 0054).

## Time

- Every stored time is an instant; a plain date is only a code-level key (ADR 0064).
- A zone is read only through `effectiveTimeZone` (`packages/core/src/time/time-zone.ts`): the venue's zone, else the organization's. Forms convert at the edge; the web app gets the zone from `apps/web/src/server/time-zones.ts`.
- Hours are advisory: scheduling outside them is allowed and warns. `check:structure` fails on zone-naive date calls and hard-coded zone names outside the time module.

## Single source of truth

- Every column is owned, derived, a projection or a snapshot (ADR 0051). Projections are written only by the database or one named function and have a reconciliation check.
- Database triggers that write projections (line occupancy, order and line state history, record relations, user name) are listed in `packages/db/CLAUDE.md`; application code never writes what a trigger writes.
- Defaults are inherited with `null`, never copied; references are foreign keys, never id lists or ids in JSON (ADR 0056). Balances are derived (ADR 0057).

## i18n

- UI text goes through next-intl in Swedish and English; messages live in `packages/i18n/messages/{sv,en}/`, and `packages/i18n/src/check-messages.ts` diffs the two trees.
- Code, comments, logs, docs and ADRs are English; Swedish appears only in translations (ADR 0009).

## Configurable domain

- No domain words in code. Each organization defines types, fields, lists, statuses and responsibilities as data; code owns only generic capabilities and flags (ADR 0021, 0059).
- Field values live in `Item.fields` (JSON) validated by `buildFieldsSchema`; MCP tool descriptions list the organization's own types and fields at `tools/list` time (`apps/mcp/CLAUDE.md`).
- A capability cannot be turned off while data exists for it (`CONFLICT`).

## Related

- ADR 0003 – Parity architecture
- ADR 0007 – AI-first UX
- ADR 0009 – Language in code and UI, and code rules
- ADR 0014 – System logging
- ADR 0015 – Superadmin
- ADR 0021 – Configurable domain
- ADR 0051 – Single source of truth: owned, derived, projected and snapshot data
- ADR 0054 – Domain history is owned data; workflow never stores facts
- ADR 0056 – One record table for configurable entities; references are relations
- ADR 0058 – External effects run after the commit
- ADR 0064 – Time and time zones
- ADR 0092 – Sheets become work orders
- `docs/specs/configurable-domain.md`, `docs/domain-model.md`
- `packages/core/CLAUDE.md`, `packages/db/CLAUDE.md`, `packages/logger/CLAUDE.md`
