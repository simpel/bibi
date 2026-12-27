---
title: Deployment and delivery
description: Docker compose in dev and production, Hetzner with Coolify, CI, release-please and the pre-push hook.
sidebar:
  order: 4
---

- Changes go straight to `main` behind a local pre-push hook; CI re-runs everything on `main` and adds build, e2e and Storybook.
- release-please keeps one release PR; merging it tags each changed package, publishes images to GHCR tagged with the git SHA and deploys that SHA.
- Production is one Hetzner server running Coolify, which deploys a single compose resource (`docker-compose.prod.yml`) by `IMAGE_TAG`.
- The server never builds images; migrations run as a one-off step before new containers take traffic.

## Delivery pipeline

```mermaid
flowchart LR
  dev["Developer"] -->|"git commit"| cm["commit-msg hook<br/>Conventional Commits"]
  cm --> pp["pre-push hook<br/>lint, structure, typecheck, tests"]
  pp -->|"push to main"| main["main"]
  main --> ci["CI workflow"]
  main --> rp["release-please"]
  rp -->|"opens or updates"| pr["Release PR"]
  pr -->|"runs"| ci
  pr -->|"merge: tags and releases"| pub["publish-images"]
  pub -->|"web, worker, migrate, backup<br/>tagged with git SHA"| ghcr["GHCR"]
  pub --> dep["deploy workflow"]
  dep -->|"SSH tunnel, set IMAGE_TAG"| coolify["Coolify"]
  coolify -->|"compose up"| server["Hetzner server"]
  dep -->|"health gate"| server
```

- Hooks live in `.githooks/` and are installed by `pnpm install` (`prepare` sets `core.hooksPath`). The pre-push hook runs lint and structure, then typecheck and tests for `--affected` packages; it is never skipped (ADR 0107). Tests need Postgres up.
- The commit-msg hook rejects titles that are not `<type>: <summary>` because release-please reads them (ADR 0060).
- `.github/workflows/ci.yml` runs on push to `main` and on pull requests. Jobs: `check` (lint, structure, typecheck via Turborepo), `test` (four shards: core, mcp, surfaces, rest, each with its own pgvector Postgres), `tools`, `storybook` and `e2e` (Playwright against a production build with a scripted model and Mailpit).
- `.github/workflows/release.yml` runs release-please on every push to `main` (config `release-please-config.json`, node-workspace plugin, one component per app and package). Merging the release PR creates `@bibi/<name>-vX.Y.Z` tags and releases, then runs `publish-images` and `deploy`. It can also be run by hand on `main` to build and deploy its head.
- `publish-images` builds `-web`, `-worker` and `-migrate` (all from `docker/Dockerfile`) and pushes them to `ghcr.io/<repo>-<image>` tagged with the full SHA.
- `.github/workflows/deploy.yml` verifies the images exist, opens an SSH tunnel to Coolify, sets `IMAGE_TAG` on the compose resource, triggers a deploy, waits for Coolify's status to reach `finished`, then polls `${WEB_ORIGIN}/api/health` and `${MCP_ORIGIN}/health`. `rollback.yml` redeploys an earlier SHA through the same job.
- Other workflows: `backup-restore.yml` (scheduled restore test, weekly) and `design-system-check.yml` (design system sync check).

## Production runtime

```mermaid
flowchart TB
  proxy["Coolify proxy (Traefik)<br/>www. and mcp. hosts;<br/>apex and redirect domain 308 to www."]
  subgraph compose["docker-compose.prod.yml"]
    migrate["migrate (one-off)"]
    web["web :3330"]
    worker["worker"]
    pg[("postgres pgvector:pg17")]
    backup["backup (nightly pg_dump)"]
  end
  s3["Hetzner Object Storage"]

  proxy --> web
  migrate --> pg
  web -->|"after migrate"| migrate
  worker -->|"after migrate"| migrate
  web --> pg
  worker --> pg
  backup --> pg
  backup --> s3
  web --> s3
```

- There is no MCP container: the web container serves MCP, and Coolify routes `mcp.<domain>` to its port 3330 (ADR 0104). The app has one address, `www.<domain>` (`WEB_ORIGIN`); Traefik 308-redirects the apex and the redirect domain to it (`server/traefik/` in `simpel/infra`), and the app does no host redirects (ADR 0128).
- No host ports are published; web only `expose`s 3330. Every service has a `mem_limit`, with Node's heap capped below it.
- Uploaded files must be in S3-compatible storage because container disk is wiped on every deploy (`STORAGE_DRIVER: s3` is fixed in compose).
- Coolify passes into containers only the keys listed in the compose file (`x-app-env`), so a new app setting needs a line there; `pnpm env:check` keeps `.env` in step with `.exampleenv`.
- Migrations must be backward compatible (expand and contract) so the previous SHA keeps working during rollout and rollback. Never roll back past a contract migration; restore from backup instead.
- The Coolify UI is never public; admins and the runner reach it over an SSH tunnel as a `deploy` user restricted to forwarding to Coolify's port (ADR 0013).
- Logs ship to Better Stack when both `BETTER_STACK_*` keys are set (ADR 0031).

## Local development

- `docker-compose.yml` (project `bibi`) starts `postgres` (`pgvector/pgvector:pg17`), `mailpit` (SMTP 1025, inbox 8025), `minio` plus a one-shot `minio-init` that creates the `bibi-files` bucket (API 9100).
- Profile `app` adds `web` and `worker` built from `docker/Dockerfile`; profile `analytics` adds `umami` and `umami-db`.
- `pnpm dev` runs the web app (with MCP at `/mcp`, port 3330) and Storybook (3332) through Turborepo. `pnpm wt:new <name>` creates a git worktree with its own database and ports.
- Tests run against a separate `<db>_test` database; `pnpm test:db` creates and migrates it.

## Related

- ADR 0002 – Tech stack and monorepo
- ADR 0013 – Hosting and deploy
- ADR 0027 – Job scheduler: pg-boss in `apps/worker`
- ADR 0031 – Staging, monitoring and log receiver
- ADR 0060 – Semantic versioning, git tags and changelog
- ADR 0063 – File storage
- ADR 0104 – MCP is served by the web app
- ADR 0107 – Push to main behind a pre-push hook
- ADR 0125 – The app moves to the apex (superseded by 0128)
- ADR 0128 – One address, www, with host redirects in the proxy
- `docs/runbooks/deploy.md`, `docs/operations/backup-and-restore.md`, `docs/runbooks/object-storage.md`
- `docker-compose.yml`, `docker-compose.prod.yml`, `docker/Dockerfile`, `.github/workflows/`
