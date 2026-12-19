---
title: Payment providers
description: How Stripe, Swish, Fortnox and Visma plug into core as ports, how a venue connects them, how routes pick one and how provider events come back.
sidebar:
  order: 30
---

- A provider is one adapter folder in `packages/core/src/providers/<key>/` that declares capabilities: `connect`, `collect`, `invoicing`, `signals` (`providers/types.ts`). Nothing outside a provider folder names a provider (ADR 0100).
- Built: Stripe (card, hosted onboarding), Swish (credentials), Fortnox and Visma eEkonomi (OAuth, `ledger: true`, invoicing).
- The venue is the merchant: each organization has one `ProviderConnection` per provider, and `PaymentMethodRoute` maps `CARD`, `SWISH`, `INVOICE` to a provider.
- Inbound changes become normalized `ProviderSignal`s through three channels: webhook (web), stream (worker), poll (worker job). All are applied as SYSTEM and deduplicated.

## Port architecture

```mermaid
flowchart LR
  Ops["Core operations<br/>(payment.*, invoice.*, deposit.*, integration.*)"] --> Reg["registry.ts<br/>findProvider / providersWith"]
  Ops --> Route["resolveRoute()<br/>PaymentMethodRoute + ProviderConnection"]
  Route --> Reg
  Reg --> Stripe["STRIPE<br/>connect: HOSTED_ONBOARDING<br/>collect: CARD<br/>signals: webhook"]
  Reg --> Swish["SWISH<br/>connect: CREDENTIALS<br/>collect: SWISH (on demand)<br/>signals: webhook"]
  Reg --> Fortnox["FORTNOX (ledger)<br/>connect: OAUTH<br/>invoicing<br/>signals: stream"]
  Reg --> Visma["VISMA (ledger)<br/>connect: OAUTH<br/>invoicing<br/>signals: poll"]
  Web["apps/web<br/>/api/providers/:provider/webhook"] -->|"receiveProviderWebhook"| Sig["ProviderSignal"]
  Worker["apps/worker<br/>provider-streams.ts + provider.poll"] --> Sig
  Sig --> Apply["applyProviderDelivery()<br/>claim ProviderEventReceipt"]
  Apply --> Sys["applySignal operations (SYSTEM)<br/>payment / invoice / integration"]
```

## Connecting a provider (OAuth)

```mermaid
sequenceDiagram
  actor Admin
  participant Web as apps/web
  participant Core as core (integration.*)
  participant DB as ProviderConnection
  participant Prov as Fortnox or Visma
  Admin->>Web: Connect on the provider card
  Web->>Core: integration.connect
  Core->>DB: store state hash, sealed PKCE verifier, start time (PENDING)
  Core-->>Admin: consent URL
  Admin->>Prov: approve
  Prov->>Web: GET /api/providers/:provider/callback?code&state
  Web->>Core: integration.completeConnect (as the signed-in user)
  Core->>DB: check state (max 10 min), one-ledger check
  Note over Core: external step, after commit (ADR 0058)
  Core->>Prov: exchangeCode, describeCompany
  Core->>DB: sealed tokens + company snapshot, status CONNECTED
  Web-->>Admin: redirect to /admin/integrations/:provider
```

Credentials (Swish) and hosted onboarding (Stripe) connect differently: Swish's dialog sends the number, certificate and passphrase to `integration.connect`, which checks them against `credentialsSchema`, then verifies with a harmless read after commit and stores them sealed. Stripe uses `paymentAccount.startOnboarding|sync|disconnect`: the connection row is inserted first, the account is created at Stripe after commit, and `status` follows the account's card capability.

## Steps

1. **Registry.** `providers/registry.ts` holds `BUILT_IN` adapters by `ProviderKey` (`providers/provider-keys.ts`); `providersWith({ capability })` filters by port, signal or connect kind. Tests swap adapters with `setProviderAdapter` (`providers/memory/`).
2. **Connect kinds.** `OAUTH` (Fortnox, Visma; PKCE, rotating refresh tokens), `HOSTED_ONBOARDING` (Stripe), `CREDENTIALS` (Swish); types in `providers/connect-types.ts`.
3. **OAuth start.** `integration.connect` (`features/integration/connect-operation.ts`) writes the pending authorization and returns the consent URL. Tokens and Swish credentials are sealed with AES-256-GCM under `INTEGRATION_SECRET_KEY` and never leave core.
4. **OAuth callback.** `apps/web/src/server/integration-callback-response.ts` runs `integration.completeConnect`, which exchanges the code in `features/integration/complete-after-commit.ts`. On success the browser lands on the provider's settings page, else on Integrations with `?outcome=denied|expired|notReady|failed`.
5. **One ledger at a time (ADR 0108).** `checkOneLedger` (`features/integration/one-ledger.ts`) refuses a second connected ledger (`CONFLICT`), checked at start and again just before the write. A new ledger moves a saved `INVOICE` route to itself (`moveInvoiceRoute`).
6. **Route resolution.** `resolveRoute({ context, method })` (`providers/resolve-route.ts`): the admin's `PaymentMethodRoute` if present, else the first connected provider in registry order that `takesMethod`, else `null`. A route to a provider that is not connected is `CONFLICT`, never a silent switch. A connection is usable when `CONNECTED`, not disconnected, and a hosted account has its id (`isUsable`, `providers/connections.ts`).
7. **Auth for a call.** `authFor` returns the account id plus a fresh access token (OAuth) or the sealed credentials. Call it only in `external` steps: a refresh rotates the refresh token. The worker's daily `integration.refreshExpiring` job refreshes connections near the end of their refresh window.
8. **Webhook.** `POST /api/providers/<provider>/webhook` runs `createProviderWebhookHandler` (`providers/receive-webhook.ts`): the provider's `webhook.verify` checks a signature (Stripe `Stripe-Signature`, HMAC-SHA256) or, for Swish's unsigned callbacks, re-reads the state from Swish. Responses: 200 applied, duplicate, ignored or unmatched; 401 bad signature; 400 not an event; 503 not configured. `/api/webhooks/stripe` stays as an alias.
9. **Apply.** `applyProviderDelivery` (`providers/apply-delivery.ts`) finds the organization from the connection's `externalAccountId` (the one cross-organization lookup, ADR 0004), claims `(provider, eventId)` in `ProviderEventReceipt`, then runs `payment.applySignal`, `invoice.applySignal` or `integration.applySignal` as SYSTEM. A failure releases the receipt so the provider retries.
10. **Stream.** `apps/worker/src/provider-streams.ts` runs each configured provider's `signals.stream`: `catchUp` first, then `start`. Fortnox's Topics stream is the only one built; its offset is stored in `ProviderStreamOffset`.
11. **Poll.** The `provider.poll` job (`apps/worker/src/jobs/provider-poll.ts`, cron `*/15 * * * *`) runs each configured `signals.poll`. Visma is the only poller; it sweeps `SENT` invoices via `providers/sweep-invoices.ts`.

## Related

- ADR 0100 – Payment providers as ports
- ADR 0087 – Fortnox connection
- ADR 0108 – One accounting system at a time
- ADR 0106 – The venue's accounting system issues every money document
- ADR 0058 – External effects after commit
- ADR 0004 – Tenancy (the cross-organization lookup)
- `docs/specs/integrations.md`, `docs/specs/payments.md`, `docs/runbooks/swish.md`, `docs/runbooks/visma.md`
