---
title: System context
description: Bibi, the people who use it and the external systems it talks to (C4 level 1).
sidebar:
  order: 1
---

- Bibi is a multi-tenant SaaS for booking conferences, food and drink, and restaurant tables. Staff use the app; guests and customers only see public pages.
- Every programmatic caller (REST, GraphQL, MCP, the AI assistant) is the same core operations behind different adapters.
- Money, mail, files, AI and analytics go through ports to external providers; a venue connects its own payment and accounting accounts.

```mermaid
flowchart LR
  staff["Staff: member, manager, admin"]
  superadmin["Superadmin (platform)"]
  guest["Guests and customers"]
  apiclient["API clients and integrations"]
  assistant["AI assistant and MCP clients"]

  bibi["Bibi<br/>(web, MCP, worker, Postgres)"]

  stripe["Stripe"]
  swish["Swish"]
  fortnox["Fortnox"]
  visma["Visma eEkonomi (Spiris)"]
  gateway["Vercel AI Gateway"]
  mail["Mail: SMTP or Resend"]
  s3["S3-compatible storage"]
  umami["Umami analytics"]
  turnstile["Cloudflare Turnstile"]
  betterstack["Better Stack logs"]

  staff -->|"web app, magic link"| bibi
  superadmin -->|"platform area"| bibi
  guest -->|"pay page, quote link, booking page, manage link"| bibi
  apiclient -->|"REST, GraphQL with API key"| bibi
  assistant -->|"MCP with OAuth token"| bibi

  bibi --> stripe
  bibi --> swish
  bibi --> fortnox
  bibi --> visma
  stripe -->|"webhooks"| bibi
  fortnox -->|"webhooks"| bibi
  bibi --> gateway
  bibi --> mail
  mail -->|"inbound webhook (Resend)"| bibi
  bibi --> s3
  bibi --> umami
  bibi --> turnstile
  bibi --> betterstack
```

## Actors

- **Staff** sign in to the web app with a magic link only (ADR 0005). Three fixed role presets (member, manager, admin) plus per-member allow/deny overrides decide access (ADR 0050).
- **Superadmin** uses platform operations that exist only in the web app (ADR 0015). The route group in code is `apps/web/src/app/[locale]/(mothership)/mothership/`.
- **Guests and customers** never sign in. They see the payment page (`apps/web/src/app/[locale]/(public)/pay`), the quote link (`.../(public)/quote`, ADR 0124) and the booking page (`.../(public)/book`) with a manage link for table reservations (ADR 0119). The public REST surface is `/api/public/v1` (`apps/web/src/app/api/public/v1/[...path]/route.ts`).
- **API clients** use REST `/api/v1` or GraphQL `/api/graphql` with an API key that belongs to the organization (ADR 0050).
- **The assistant** is an MCP client of Bibi's own MCP server as the signed-in user; it has no special path into the service layer (ADR 0007). External MCP clients (for example Claude Desktop) use the same tools.

## External systems

External hosts come only from env, read through `@bibi/config` (see `.exampleenv`).

| System | Role | Env keys |
| --- | --- | --- |
| Stripe | Card payments for venues (Connect) and Bibi's own subscription billing; webhooks at `/api/webhooks/stripe` and `/api/webhooks/stripe-billing` | `STRIPE_*` |
| Swish | Swish Handel payments, API root from env; simulator in dev | `SWISH_API_BASE_URL` |
| Fortnox | Accounting system (invoices, prepayment invoices, payment mirroring) via OAuth | `FORTNOX_*` |
| Visma eEkonomi (Spiris) | Accounting system, payments polled | `VISMA_*` |
| Vercel AI Gateway | Provider-agnostic model access for the assistant and embeddings | `AI_GATEWAY_API_KEY` |
| Mail | SMTP (Mailpit in dev) or Resend; Resend inbound webhook at `/api/webhooks/resend` | `MAIL_PROVIDER`, `SMTP_URL`, `RESEND_*`, `MAIL_INBOUND_DOMAIN` |
| S3-compatible storage | Uploaded files (MinIO in dev, Hetzner Object Storage in production); a disk adapter exists for local use | `STORAGE_DRIVER`, `S3_*` |
| Umami | Self-hosted product analytics, events sent server-side | `UMAMI_ORIGIN`, `UMAMI_WEBSITE_ID` |
| Cloudflare Turnstile | Captcha on the guest booking page, optional | `TURNSTILE_*` |
| Better Stack | Optional log shipping | `BETTER_STACK_*` |

- Payment and accounting providers sit behind ports in core (`packages/core/src/providers/`); code outside that folder never names a provider (ADR 0100).
- Money needs one connected accounting system at a time, Fortnox or Visma (ADR 0108). Peppol is sent by Fortnox or Visma, never by Bibi (ADR 0106).
- BankID is deferred (ADR 0029).

## Related

- ADR 0001 – Primary target group: venues that sell conferences with food and drink
- ADR 0005 – Authentication
- ADR 0007 – AI-first UX
- ADR 0012 – Email provider
- ADR 0015 – Superadmin
- ADR 0050 – Permission presets and per-user overrides
- ADR 0063 – File storage
- ADR 0100 – Payment providers as ports
- ADR 0106 – The venue's accounting system issues every money document; orders are business or private
- ADR 0108 – One accounting system at a time
- ADR 0119 – Guests book restaurant tables themselves
- `docs/specs/integrations.md`, `docs/specs/payments.md`, `docs/specs/analytics.md`, `docs/specs/table-reservations.md`
- `.exampleenv`
