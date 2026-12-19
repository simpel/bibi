---
title: Audit and logging
description: "The system log, AuditLog and domain history: what each records, how they correlate, how actor and conversation are stamped, and how retention and pseudonymisation run."
sidebar:
  order: 5
---

- Three separate records with different jobs. **System log**: every operation and system event, as JSON lines, never with input or output. **AuditLog**: before and after images of successful commands, written in the command's transaction. **Domain history**: owned, append-only tables (for example order status changes) that features read; no feature reads history from `AuditLog`.
- Both logs share `requestId` and `surface`, so one request can be followed across them. The assistant chain shares one id because `x-request-id` is forwarded to MCP.
- `AuditLog` carries the actor type (`USER`, `AI`, `API_KEY`, `SYSTEM`), the actor id, the `conversationId` for AI actions and `approvedBy` for approved proposals.
- Retention differs: `SystemLog` rows are purged after `SYSTEM_LOG_RETENTION_DAYS` (default 30), and `AuditLog` rows are kept and have personal values redacted after `AUDIT_LOG_PSEUDONYMISE_AFTER_DAYS` (default 365).

## Where each record is written

```mermaid
flowchart TD
    REQ["Entry point: withRequestLogging or runWithLogContext"] --> CTX["Log context: requestId, surface"]
    CTX --> RES["resolveExecuteContext adds organizationId, userId, actorType, conversationId"]
    RES --> EX["core execute()"]
    EX --> TX["Command transaction"]
    TX --> AUD["AuditLog rows: actor, approvedBy, conversationId, requestId, surface"]
    TX --> HIST["Domain history rows, for example order status changes"]
    EX --> LOG["logOperation: operation.completed, rejected or failed"]
    CTX --> HTTP["http.request line"]
    LOG --> PINO["pino JSON to stdout"]
    HTTP --> PINO
    PINO --> SINK["createSystemLogSink: batched createMany"]
    SINK --> SL[("SystemLog table")]
    PINO --> BS["Better Stack sink, optional"]
```

## Actor and approval

```mermaid
sequenceDiagram
    participant AI as Assistant (AI actor)
    participant M as MCP tool
    participant U as User (web)
    participant X as core execute
    participant A as AuditLog

    AI->>M: command tool call (x-bibi-actor ai, conversation id)
    M-->>AI: approval_required with signed approvalToken
    AI-->>U: proposal card
    U->>M: approval_confirm (own token, no AI header)
    M->>X: execute as actor ai, conversationId from token, approvedBy user
    X->>A: row actorType AI, actorId user, conversationId, approvedBy
```

## Retention jobs

```mermaid
flowchart LR
    W["Worker pg-boss"] --> J1["system.pseudonymiseAuditLog daily 03:30"]
    J1 --> P["pseudonymiseAuditLog: redact before and after, set pseudonymisedAt"]
    P --> AL[("AuditLog rows kept")]
    SINK["System log sink flush"] --> PU["createPurger: at most hourly"]
    PU --> SL[("SystemLog older than retention deleted")]
```

## Steps

1. **Log context.** `withRequestLogging` (HTTP) or `runWithLogContext` (web `runOperation`, worker `runJob`) opens an `AsyncLocalStorage` context with `requestId` and `surface` (`packages/logger/src/`). An entry point without either logs as surface `system` with no `requestId`.
2. **Caller fields.** `logResolution` (`packages/auth/src/resolve/log-resolution.ts`) adds `organizationId`, `userId`, `actorType` and `conversationId` after authentication.
3. **System log line.** `logOperation` (`packages/core/src/operations/log-operation.ts`) writes exactly one line per `execute`: `operation.completed` (info), `operation.rejected` (warn, caller's fault) or `operation.failed` (error, for `INTERNAL` and `UNAVAILABLE`). Fields include operation, kind, entity type, actor type and id, `conversationId`, `approvedBy` and duration. Input and output are never logged. Failed hooks log `operation.afterCommitFailed` and `operation.followUpFailed`. MCP adds `mcp.toolCalled`, and jobs add `job.started|completed|failed`.
4. **System log storage.** `initLogger({ service, sinks })` takes `createSystemLogSink` (`packages/db/src/system-log/create-system-log-sink.ts`), which buffers lines (bounded) and writes `SystemLog` rows in batches via `toSystemLogRow`. Web registers it in `apps/web/src/instrumentation-node.ts` and the worker in `apps/worker/src/main.ts`. The superadmin log view (`/mothership/logs`) reads it. With `BETTER_STACK_HOST` and `BETTER_STACK_SOURCE_TOKEN` set, lines at info and above also ship to Better Stack.
5. **AuditLog.** `runCommand` calls `writeAudit` inside the transaction, so a rolled-back command leaves no row. `auditRows` (`operations/audit-rows.ts`) writes one row per `recordChange`, or one row from the output if nothing was recorded. It stamps `requestId` and `surface` from the log context. `runExternal` writes its own audit rows after the commit. Platform commands use `organizationId = PLATFORM_SCOPE`. Read access is `auditLog.list|get` with `audit:read`.
6. **Actor stamping.** `ACTOR_TYPE` maps `user`, `ai`, `system`, `apiKey` to `USER`, `AI`, `SYSTEM`, `API_KEY`. `actorId` is the user id, else the API key id. For an AI action the approval flow sets `conversationId` and `approvedBy` (`apps/mcp/CLAUDE.md`, "Approval flow").
7. **Domain history.** History a feature needs (order status changes, order versions) is stored in its own tables, not derived from `AuditLog`, because audit rows are permission-gated and pseudonymised (ADR 0054, ADR 0116).
8. **Pseudonymisation.** The job `system.pseudonymiseAuditLog` (`apps/worker/src/jobs/pseudonymise-audit-log.ts`, cron `30 3 * * *`) runs `pseudonymiseAuditLog` (`packages/db/src/audit-log/pseudonymise-audit-log.ts`). It redacts personal keys in `before` and `after` with `redactAuditImage` for rows older than the configured days, in batches, sets `pseudonymisedAt`, and skips rows already done. Actor, entity, operation, timestamps, `requestId` and `surface` stay, and the rows are not deleted. It is the only writer that changes an `AuditLog` row.
9. **System log purge.** `createPurger` (`packages/db/src/system-log/purge-system-log.ts`) deletes `SystemLog` rows older than `SYSTEM_LOG_RETENTION_DAYS` at most once per hour, after a flush.
10. **Analytics.** Separate from both logs: `emitOperationAnalytics` sends allowlisted events from `execute` and `assistant.mutation.approved` for approved AI commands, never affecting the `Result`.

## Related

- ADR 0006 – Database conventions
- ADR 0014 – System logging
- ADR 0015 – Superadmin
- ADR 0027 – Job scheduler: pg-boss in `apps/worker`
- ADR 0032 – AuditLog retention and pseudonymisation
- ADR 0054 – Domain history is owned data; workflow never stores facts
- ADR 0116 – Order versions, restore and the superseded quote
- `packages/logger/CLAUDE.md`, `docs/specs/analytics.md`
