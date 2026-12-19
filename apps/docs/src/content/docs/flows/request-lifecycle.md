---
title: Request lifecycle
description: How a call travels from an entry point through logging, caller resolution and core execute to the database, logs and audit trail.
sidebar:
  order: 1
---

- Every entry point (web server action, GraphQL, REST, MCP, worker job) ends in the same function: core `execute`. Surfaces are thin adapters.
- An entry point opens a log context (`requestId`, `surface`), resolves the caller once with `resolveExecuteContext`, then calls `execute` with the operation, the raw input and that context.
- `execute` validates input, authorizes, runs the handler (commands in one transaction with the audit rows), validates output, runs post-commit steps, writes exactly one system log line and emits an allowlisted analytics event.
- Failures are typed `AppError` values in a `Result`; each surface maps them (`toHttpStatus`, `toGraphqlExtensions`, `toMcpError`, `toActionResult`).

## HTTP surfaces (REST, GraphQL, MCP)

```mermaid
sequenceDiagram
    participant C as Client
    participant L as withRequestLogging
    participant A as Surface adapter
    participant R as resolveExecuteContext
    participant X as core execute
    participant DB as Postgres (scopedDb)
    participant S as Log sink and analytics

    C->>L: HTTP request
    L->>L: open log context (requestId, surface)
    L->>A: handler(request)
    A->>R: resolveExecuteContext({ headers })
    R-->>A: ExecuteContext or AppError
    A->>X: execute({ operation, input, context, afterCommit })
    X->>X: parse input (Zod)
    X->>X: authorize (systemOnly, checkPermission)
    X->>DB: transaction: handler, output check, audit rows
    DB-->>X: committed value
    X->>X: external, followUp, afterCommit hooks
    X->>S: one operation.* log line and analytics event
    X-->>A: Result
    A-->>L: Response (Result mapped to status)
    L->>S: http.request line
    L-->>C: Response with x-request-id
```

## Web app and worker

```mermaid
sequenceDiagram
    participant U as Server component or action
    participant RO as web runOperation
    participant R as resolveExecuteContext
    participant X as core execute
    participant J as Worker runJob
    participant F as forEachOrganization

    U->>RO: runOperation({ operation, input })
    RO->>RO: runWithLogContext (requestId, surface web)
    RO->>R: getRequestContext (cached per request)
    R-->>RO: ExecuteContext
    RO->>X: execute(...) with web afterCommit hooks
    X-->>RO: Result
    RO-->>U: Result (toActionResult in actions)
    J->>J: runWithLogContext (own requestId, surface system)
    J->>F: handler({ db })
    F->>X: execute(...) with createSystemContext per organization
```

## Steps

1. **Log context.** HTTP adapters (`packages/api/src/create-rest-handler.ts`, `packages/graphql/src/server/create-handler.ts`, `apps/mcp/src/http/create-mcp-handler.ts`) are wrapped in `withRequestLogging({ surface, handler })` (`packages/logger/src/with-request-logging.ts`). It reuses a valid incoming `x-request-id`, logs one `http.request` line (path only, 4xx warn, 5xx error) and echoes the id on the response.
2. **Web has no HTTP wrapper per action.** `apps/web/src/server/run-operation.ts` uses `runWithLogContext` with `webLogContext` (`request-log-context.ts`, surface `web`) and runs `execute` with the `afterCommit` hooks (search indexing, invitation mail, billing mail). Server actions call it and convert with `apps/web/src/server/to-action-result.ts`.
3. **Caller resolution.** `resolveExecuteContext` (`packages/auth/src/resolve/resolve-execute-context.ts`) is the only caller lookup. It builds the context with `createExecuteContext`, which pins `db` to a `scopedDb` for the organization. On success it adds `organizationId`, `userId`, `actorType` and `conversationId` to the log context (`log-resolution.ts`). See [Authentication](/flows/authentication/).
4. **Validate.** `parseWith` checks `operation.input` (`packages/core/src/operations/execute.ts`).
5. **Authorize.** `authorize` (`operations/authorize.ts`) refuses `systemOnly` operations for non-system actors, then `checkPermission` (`operations/check-permission.ts`). See [Permissions](/flows/permissions/).
6. **Run.** Queries run `runQuery`. Commands run `runCommand` (`operations/run-command.ts`): one transaction with the handler (using `tx` and `recordChange`), output validation, order version capture, and `writeAudit`. A rejected output rolls everything back.
7. **After the commit.** Only for successful commands: `runExternal` (provider calls, mail; ADR 0058), `runFollowUp` (internal follow-up work; ADR 0092), then the surface's `afterCommit` hooks. A failure here is logged and never undoes the command.
8. **Log and analytics.** `execute` always calls `logOperation` (`operation.completed|rejected|failed`) and `emitOperationAnalytics`. See [Audit and logging](/flows/audit-and-logging/).
9. **Result mapping.** REST: `handleRoute` (`packages/api/src/http/handle-route.ts`) returns JSON or `errorResponse`. GraphQL: `runOperation` (`packages/graphql/src/schema/run-operation.ts`) throws `toGraphqlError`. MCP: tool results via `toMcpError`; AI-proposed commands return `approval_required` instead of running.
10. **Worker.** `runJob` (`apps/worker/src/run-job.ts`) opens a `system` log context with its own `requestId` and logs `job.started|completed|failed`. Per-organization jobs use `forEachOrganization` (`apps/worker/src/for-each-organization.ts`) with `createSystemContext`.

## Related

- ADR 0003 – Parity architecture
- ADR 0010 – Web data access
- ADR 0014 – System logging
- ADR 0027 – Job scheduler: pg-boss in `apps/worker`
- ADR 0058 – External effects run after the commit
- ADR 0092 – Sheets become work orders
- `packages/core/CLAUDE.md`, `packages/logger/CLAUDE.md`, `docs/specs/analytics.md`
