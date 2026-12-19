---
title: Background jobs
description: How the worker schedules and runs pg-boss jobs, provider streams and the assistant's OAuth provisioning.
sidebar:
  order: 41
---

- `apps/worker` is a separate process. pg-boss keeps queues and cron schedules in Postgres.
- A job is a `JobDefinition` (name, cron, optional `retryLimit`, handler). Schedules live in code, never in Coolify's UI.
- Jobs call core operations as SYSTEM, one organization at a time, and never write tables directly (one exception: `system.pseudonymiseAuditLog` redacts across organizations through `@bibi/db`, a documented exemption in `tools/lib/import-rules.mjs`, ADR 0014).
- Provider streams are not jobs: they are long-lived connections started once at boot. Providers without push are polled by the `provider.poll` job.

## Startup and run flow

```mermaid
flowchart TD
  A["main.ts: initLogger, set reservation and quote mailers"] --> B["createBoss + boss.start()"]
  B --> C["registerJobs({ boss, db, jobs: JOBS })"]
  C --> D["per job: createQueue, schedule(cron, tz), work"]
  D --> E["provisionAssistant (if WEB_OAUTH_CLIENT_ID)"]
  E --> F["startProviderStreams"]
  F --> G["per stream provider: catchUp, then stream.start()"]
  G --> H(["SIGTERM/SIGINT: stop streams, boss.stop graceful 20s, flush log sink"])

  T(["pg-boss fires cron"]) --> R["runJob: runWithLogContext surface=system, new requestId"]
  R --> J["job.handler({ db })"]
  J --> O["forEachOrganization: SYSTEM context per organization"]
  O --> X["execute({ operation, context })"]
  X --> L["log job.completed or job.failed"]
  L -->|"throws"| RT["pg-boss retries (retryLimit, default 2)"]
```

1. `src/main.ts` initialises the logger, injects the reservation and quote mailers into core (`setReservationMailer`, `setQuoteMailer`), starts pg-boss, then registers jobs.
2. `src/register-jobs.ts` is idempotent: for each job it creates the queue (`retryLimit ?? 2`), calls `boss.schedule(name, cron, null, { tz })` and `boss.work`. `tz` is `effectiveTimeZone({})`, the zone without an organization, never a constant (ADR 0064).
3. `src/provision-assistant.ts` keeps the assistant's OAuth client in step with `WEB_OAUTH_CLIENT_ID` through `@bibi/auth/provision`. Unset means the assistant is off. A failure is logged and never fatal.
4. `src/provider-streams.ts` loops `providersWith({ capability: "stream" })` from core's registry. Per configured provider it runs `catchUp`, logs a failure without stopping, then calls `start()`. No provider is named in the worker.
5. On each tick `src/run-job.ts` wraps the handler in `runWithLogContext` (`surface: "system"`, fresh `requestId`) and logs `job.started`, `job.completed` or `job.failed`. A failure is rethrown so pg-boss applies the retry policy.
6. `src/for-each-organization.ts` builds `createSystemContext({ organizationId, db })` per organization. One organization's error result or throw is logged as `job.organizationFailed` and does not stop the rest.

## Jobs

Defined in `apps/worker/src/jobs/`, listed in `apps/worker/src/jobs.ts`. Cron is evaluated in `effectiveTimeZone({})`.

| Job (queue name) | Cron | What it does |
| --- | --- | --- |
| `order.expireHolds` | `*/15 * * * *` | Core `expireOrderHolds` per organization (ADR 0044). |
| `system.pseudonymiseAuditLog` | `30 3 * * *` | Calls `pseudonymiseAuditLog` from `@bibi/db`: redacts personal values in `AuditLog.before/after` older than `AUDIT_LOG_PSEUDONYMISE_AFTER_DAYS`. Rows are kept. Not per organization. |
| `integration.refreshExpiring` | `17 3 * * *` | Core `refreshExpiringIntegrations`: refreshes OAuth connections whose refresh token expires within the provider's window. |
| `provider.poll` | `*/15 * * * *` | For each configured provider with a `signals.poll` port, runs `poll.run({ db })` (re-reads what Bibi raised there). One failure does not stop the others. |
| `payment.refundRetry` | `*/15 * * * *` | Per organization: `payment.retryRefunds` (refunds stuck PENDING at the provider), then `invoice.retryCredits` (credits whose answer was lost). |
| `archive.purgeExpired` | `0 3 * * *` | Core `purgeExpiredArchives`: deletes archived records older than the organization's `archiveRetentionDays`. Records in use and money records are skipped and retried next night. |
| `reservation.eraseBookers` | `30 3 * * *` | Core `eraseReservationBookers`: erases booker data 90 days after the visit. |
| `reservation.sendReminders` | `5 * * * *` | Core `remindReservations`: mails tomorrow's guests a reminder with their manage link. |
| `quote.sendReminders` | `15 * * * *` | Core `remindQuotes`: mails the contact two days before a sent quote runs out. |
| `quote.expireOverdue` | `20 * * * *` | Core `expireOverdueQuotes`: expires sent quotes past their valid-until date. |
| `approval.purgeConsumed` | `45 3 * * *` | Core `purgeConsumedApprovals` per organization: deletes redeemed assistant approval tokens expired over an hour ago (clock skew grace). |

## Provider streams vs `provider.poll`

```mermaid
flowchart LR
  REG["core provider registry (providersWith)"] -->|"capability stream"| S["startProviderStreams at boot"]
  REG -->|"capability poll"| P["provider.poll job every 15 min"]
  S --> S1["stream.catchUp then stream.start() (long-lived)"]
  P --> P1["poll.run({ db }) per configured provider"]
```

The stream implementation lives in the provider's folder in core, not in the worker.

## Related

- ADR 0027 – Job scheduler: pg-boss in `apps/worker`
- ADR 0014 – System logging
- ADR 0064 – Time and time zones
- ADR 0090 – Order money through the venue's own providers
- ADR 0100 – Payment providers as ports
- ADR 0118 – Deleting archived records
- ADR 0032 – Audit log retention
- `apps/worker/CLAUDE.md`
