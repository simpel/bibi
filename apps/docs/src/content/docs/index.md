---
title: Bibi architecture
description: How Bibi is built, and how its major flows run.
---

- How Bibi is built: structure first, then one page per major flow, each with Mermaid diagrams and the real code paths.
- Why lives in the ADRs (`docs/decisions/`), behaviour in the specs (`docs/specs/`), entities in `docs/domain-model.md`. These pages link them, never copy them.
- Pages describe only what is built. A change that alters a documented flow updates its page in the same change.

```mermaid
flowchart LR
  subgraph Surfaces
    WEB["Web app (Next.js)"]
    GQL["GraphQL"]
    REST["REST /api/v1"]
    MCP["MCP /mcp"]
  end
  AI["Assistant (/api/chat)"] -->|"MCP as the signed-in user"| MCP
  WORKER["Worker (pg-boss)"]
  WEB & GQL & REST & MCP & WORKER --> CORE["packages/core: execute(operation)"]
  CORE --> DB[("Postgres + pgvector")]
  CORE --> PROV["Providers: Stripe, Swish, Fortnox, Visma"]
  CORE --> MAIL["Mail, storage, analytics"]
```

## Structure

- [System context](/structure/system-context/): users and external systems (C4 level 1).
- [Containers](/structure/containers/): the deployable units and how they talk (C4 level 2).
- [Packages](/structure/packages/): the workspace dependency graph and what each package owns.
- [Deployment and delivery](/structure/deployment/): compose, Hetzner and Coolify, CI, releases.
- [Cross-cutting concepts](/structure/crosscutting/): operation model, errors, logging, time, single source of truth, i18n.

## Flows

| Area | Pages |
| --- | --- |
| Platform | [Request lifecycle](/flows/request-lifecycle/), [Surface parity](/flows/parity/), [Authentication and tenancy](/flows/authentication/), [Permissions](/flows/permissions/), [Audit and logging](/flows/audit-and-logging/) |
| AI | [Assistant chat and approval](/flows/assistant/), [Change preview and change sets](/flows/change-preview/), [Search and skills](/flows/search-and-skills/), [Inbound messages](/flows/inbound-messages/) |
| Orders | [Order lifecycle](/flows/order-lifecycle/), [Order intake](/flows/order-intake/), [Requirements and run sheets](/flows/requirements-and-run-sheets/), [Tasks and notifications](/flows/tasks-and-notifications/) |
| Money | [Payment providers](/flows/payment-providers/), [Payments and refunds](/flows/payments/), [Invoicing](/flows/invoicing/), [Subscription billing](/flows/subscription-billing/) |
| Operations | [Table reservations](/flows/table-reservations/), [Background jobs](/flows/background-jobs/), [Mail and files](/flows/mail-and-files/), [Onboarding](/flows/onboarding/) |
