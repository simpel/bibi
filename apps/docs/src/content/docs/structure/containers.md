---
title: Containers
description: The deployable units of Bibi and how they talk (C4 level 2).
sidebar:
  order: 2
---

- One Next.js process (`apps/web`) serves the UI, server actions, REST, GraphQL, the chat endpoint, webhooks and MCP.
- `apps/worker` runs pg-boss jobs against the same Postgres; web only enqueues, it never runs jobs.
- `apps/mcp` is a library mounted by web over HTTP; on its own it runs only over stdio.
- Postgres 17 with pgvector is the only stateful service Bibi owns (pg-boss uses its own `pgboss` schema).

```mermaid
flowchart TB
  subgraph clients["Callers"]
    browser["Browser"]
    ext["API clients"]
    mcpclient["MCP clients"]
    public["Guests"]
  end

  subgraph web["apps/web (Next.js, :3330)"]
    ui["Pages and server actions"]
    rest["REST /api/v1 and /api/public/v1"]
    gql["GraphQL /api/graphql"]
    chat["/api/chat"]
    mcpmount["/mcp and /health"]
    hooks["Webhooks and callbacks"]
  end

  worker["apps/worker (pg-boss)"]
  db[("Postgres + pgvector")]
  ext2["External providers"]

  browser --> ui
  browser --> chat
  ext --> rest
  ext --> gql
  mcpclient --> mcpmount
  public --> ui
  public --> rest
  ext2 --> hooks

  chat -->|"MCP over HTTP as the user"| mcpmount
  ui --> db
  rest --> db
  gql --> db
  mcpmount --> db
  hooks --> db
  worker --> db
  worker --> ext2
  web --> ext2
```

```mermaid
flowchart LR
  subgraph dev["Local dev only"]
    mailpit["Mailpit :1025 / :8025"]
    minio["MinIO :9100"]
    storybook["Storybook :3332 (packages/ui)"]
    docs["Docs :3336 (apps/docs)"]
    umamidev["Umami (profile analytics)"]
  end
  web2["apps/web"] --> mailpit
  web2 --> minio
  web2 --> umamidev
```

## How they talk

- **Web to core in-process.** Server components and server actions run core operations through one layer that resolves the caller with `resolveExecuteContext` and calls `execute`; the web app does not read through GraphQL (ADR 0010).
- **Adapters in one process.** `apps/web/src/server/handlers.ts` builds the REST handler (`@bibi/api`), the GraphQL handler (`@bibi/graphql`) and the MCP handler (`@bibi/mcp`, `createMcpHandler`), and Next routes mount them (`apps/web/src/app/api/v1/[...path]/route.ts`, `.../api/graphql/route.ts`, `.../app/mcp/route.ts`).
- **Assistant loop.** `/api/chat` (`apps/web/src/app/api/chat/route.ts`) runs the AI SDK in `@bibi/ai`, which connects to `${MCP_ORIGIN}/mcp` as an MCP client with the user's token (`packages/ai/src/mcp/connect-mcp.ts`). One `x-request-id` is passed along so the whole chain is one trace. Commands from the AI actor return an `approval_required` proposal; the web app calls `approval_confirm` as the user when they approve (`apps/mcp/CLAUDE.md`).
- **Webhooks and callbacks** in web: `/api/auth/[...all]` (Better Auth), `/api/webhooks/stripe`, `/api/webhooks/stripe-billing`, `/api/webhooks/resend`, `/api/providers/[provider]/webhook|callback`, `/api/integrations/fortnox/callback`, plus `/api/files/[...key]`, `/api/notifications/stream` (SSE) and `/api/health`.
- **Jobs.** `apps/worker/src/main.ts` starts pg-boss (`create-boss.ts`), registers job definitions (`register-jobs.ts`) and runs provider streams (`provider-streams.ts`). Jobs call core operations as SYSTEM; examples in `apps/worker/src/jobs/` include `expire-order-holds`, `payment-refund-retry`, `provider-poll`, `purge-archives`, `pseudonymise-audit-log`.
- **Push to the browser.** Postgres triggers call `pg_notify`; web listens on one connection per process and streams unread counts over SSE (`packages/db/CLAUDE.md`, `apps/web/src/server/notification-listener.ts`).
- **Connection budget.** Each process (web, worker) opens a pool of `DATABASE_POOL_MAX` connections (default 10) plus a notification listener; the sum must stay below Postgres `max_connections`.
- **Stdio MCP.** `apps/mcp` run alone resolves `BIBI_API_KEY` once at startup and speaks stdio (`apps/mcp/src/stdio.ts`).
- **Single web instance caveat.** Single-use approval tokens are tracked in memory per web process; several instances would need a shared store.

## Related

- ADR 0003 – Parity architecture
- ADR 0007 – AI-first UX
- ADR 0010 – Web data access
- ADR 0027 – Job scheduler: pg-boss in `apps/worker`
- ADR 0094 – In-app notifications
- ADR 0097 – Page loading: one pass for light pages, streaming for heavy ones, budgets for both
- ADR 0104 – MCP is served by the web app
- `apps/mcp/CLAUDE.md`, `apps/worker/CLAUDE.md`, `apps/web/CLAUDE.md`, `packages/db/CLAUDE.md`
- `docker-compose.yml`
