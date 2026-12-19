---
title: Packages
description: Workspace dependency graph of apps/* and packages/*, and what each package owns.
sidebar:
  order: 3
---

- A pnpm workspace with Turborepo; every app and package has its own semver (ADR 0060).
- `@bibi/core` is the hub: operations, Zod schemas, permissions and `AppError`/`Result`. REST, GraphQL, MCP and the web app are adapters over it.
- `@bibi/config` and `@bibi/logger` sit at the bottom; almost everything depends on them.
- The edges below are the `dependencies` entries in each `package.json` (dev dependencies are noted separately).

## Apps to packages

`@bibi/config` and `@bibi/logger` are omitted from the diagrams for readability; see the table below for who depends on them.

```mermaid
flowchart LR
  web["apps/web"]
  mcp["apps/mcp"]
  worker["apps/worker"]

  ai["@bibi/ai"]
  api["@bibi/api"]
  auth["@bibi/auth"]
  core["@bibi/core"]
  db["@bibi/db"]
  graphql["@bibi/graphql"]
  i18n["@bibi/i18n"]
  mail["@bibi/mail"]
  storage["@bibi/storage"]
  ui["@bibi/ui"]

  web --> mcp
  web --> ai
  web --> api
  web --> auth
  web --> core
  web --> db
  web --> graphql
  web --> i18n
  web --> mail
  web --> storage
  web --> ui

  mcp --> ai
  mcp --> auth
  mcp --> core
  mcp --> db
  mcp --> graphql
  mcp --> mail
  mcp --> storage

  worker --> auth
  worker --> core
  worker --> db
  worker --> mail
```

## Between packages

```mermaid
flowchart BT
  db["@bibi/db"]
  analytics["@bibi/analytics"]
  core["@bibi/core"]
  api["@bibi/api"]
  graphql["@bibi/graphql"]
  auth["@bibi/auth"]
  ai["@bibi/ai"]
  mail["@bibi/mail"]
  storage["@bibi/storage"]
  i18n["@bibi/i18n"]
  ui["@bibi/ui"]

  core --> db
  core --> analytics
  api --> core
  graphql --> core
  graphql --> db
  auth --> core
  auth --> db
  auth --> i18n
  auth --> mail
  ai --> core
  ai --> auth
  ai --> db
  mail --> core
  mail --> i18n
  storage --> core
```

- Dev-only edges: `@bibi/mcp` to `@bibi/api`; `@bibi/api` to `@bibi/config` and `@bibi/db`; `@bibi/graphql`, `@bibi/i18n` and `@bibi/ui` to `@bibi/config`.
- `@bibi/ui` and `@bibi/i18n` have no runtime workspace dependencies. `@bibi/docs` (`apps/docs`) has none at all.
- Runtime dependents of `@bibi/config`: analytics, auth, core, db, logger, mail, storage, mcp, web, worker, ai. Runtime dependents of `@bibi/logger`: analytics, api, auth, core, graphql, mail, storage, ai, mcp, web, worker.
- `@bibi/db` is imported at runtime only by core and auth by rule; other packages list it for types or a documented exemption (`DB_IMPORT_EXEMPTIONS` in `tools/lib/import-rules.mjs`, ADR 0113). Business code always goes through `scopedDb`.
- Client components import `@bibi/core/schemas` (zod only), never `@bibi/core` itself.

## Responsibilities

| Workspace | Responsibility |
| --- | --- |
| `apps/web` | Next.js app: UI, server actions, `/api/chat`, webhooks, and the mount points for REST, GraphQL and MCP |
| `apps/mcp` | MCP server; HTTP handler mounted by web (`/mcp`), stdio when run alone |
| `apps/worker` | pg-boss job scheduler and queue worker; jobs run core operations as SYSTEM |
| `apps/docs` | This documentation site (Astro Starlight) |
| `packages/core` | Operations, Zod schemas, permissions, `AppError`/`Result`; the single source of truth for logic |
| `packages/db` | Prisma schema, migrations, org-scoped client (`scopedDb`), SQL triggers |
| `packages/auth` | Better Auth config; shared session, API key, OAuth and permission resolution |
| `packages/graphql` | Pothos schema generated from core operations and entities |
| `packages/api` | REST `/api/v1` and OpenAPI generated from operations |
| `packages/ai` | AI SDK setup, MCP client, generative UI registry, system skills |
| `packages/ui` | Components, tokens and Storybook |
| `packages/i18n` | next-intl messages, Swedish and English |
| `packages/config` | Typed, validated environment variables; shared tsconfig and Biome config |
| `packages/analytics` | `AnalyticsProvider` (Umami, no-op, memory); the event allowlist lives in core |
| `packages/mail` | `MailProvider` with SMTP and Resend adapters |
| `packages/storage` | `StorageProvider` with disk and S3 adapters |
| `packages/logger` | System log (pino) and request context |

## Related

- ADR 0002 – Tech stack and monorepo
- ADR 0003 – Parity architecture
- ADR 0010 – Web data access
- ADR 0060 – Semantic versioning, git tags and changelog
- ADR 0063 – File storage
- ADR 0113 – Record access by relation
- `CLAUDE.md` (package layout), `tools/check-structure.mjs`, `tools/lib/import-rules.mjs`
- `pnpm-workspace.yaml`, `turbo.json`
