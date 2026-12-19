---
title: Subscription billing
description: "Bibi's own billing of venues: trial, Stripe Checkout, seats, the access gate and the billing webhook."
sidebar:
  order: 33
---

- Bibi bills venues through Stripe Billing on Bibi's platform account, never a venue's own account. This is separate from order money (ADR 0091, 0095).
- One plan: 4 990 SEK a month excl. VAT, or yearly with 10 % off; 10 seats included, extra seats 49 SEK a month. A first yearly subscription gets 50 % off its first invoice (`bibi_first_year_50`). Stripe Tax adds VAT.
- A new organization has a 14-day trial with no payment details. The trial is Bibi's, not Stripe's. After it the app waits for payment.
- Access is derived on read. Stripe config is platform data set by a superadmin (`BillingConfig`, sealed); unset means billing is `UNAVAILABLE` and the gate stays open.

## Pay and mirror

```mermaid
sequenceDiagram
  actor Admin
  participant Web as apps/web
  participant Core as core (billing.*)
  participant Stripe
  participant Hook as POST /api/webhooks/stripe-billing
  Admin->>Web: open /billing/pay
  Web->>Core: billing.startCheckout (billing:write)
  Core->>Core: upsert BillingAccount row
  Note over Core,Stripe: external, after commit
  Core->>Stripe: create customer (first time)
  Core->>Stripe: Checkout Session (subscription, trial rest, Stripe Tax)
  Core-->>Admin: Checkout URL
  Admin->>Stripe: pays
  Stripe-->>Web: return to /billing/pay/done
  Web->>Core: billing.sync
  Core->>Stripe: read subscription
  Core->>Core: applySubscription (mirror snapshot)
  Stripe->>Hook: signed event
  Hook->>Core: billing.applySignal (SYSTEM)
  Core->>Stripe: getSubscription (read back)
  Core->>Core: applySubscription, then syncSeats
```

## Access gate

```mermaid
stateDiagram-v2
  [*] --> TRIAL: organization created (14 days)
  TRIAL --> ACTIVE: subscription active or trialing
  TRIAL --> REQUIRED: trial over, Stripe configured
  REQUIRED --> ACTIVE: Checkout paid
  ACTIVE --> PAST_DUE: payment fails
  PAST_DUE --> ACTIVE: payment recovers
  ACTIVE --> REQUIRED: subscription canceled
```

`TRIAL`, `ACTIVE`, `PAST_DUE`, `EXEMPT` and `UNCONFIGURED` keep the app open; only `REQUIRED` closes it. `EXEMPT` (superadmin flag) and `UNCONFIGURED` (trial over, Stripe not set up) are outside the diagram: they bypass or precede the Stripe states.

## Steps

1. **Platform setup.** A superadmin saves the Stripe key (`billingConfig.update`, `packages/core/src/platform/billing/`, web `/mothership` only). `provisionStripe` creates, idempotently by lookup key, the product, base and seat prices, the first-year coupon, the Customer Portal configuration and the webhook endpoint, and stores the key and webhook secret sealed.
2. **Trial.** `effectiveTrialEnd` (`features/billing/plan.ts`) is the stored `trialEndsAt` override, else organization creation plus 14 days. A superadmin can extend it or mark the organization exempt.
3. **Gate.** `deriveAccess` (`features/billing/access.ts`): exempt, then `active` or `trialing` is `ACTIVE`, `past_due` is `PAST_DUE`, within trial is `TRIAL`, not configured is `UNCONFIGURED`, else `REQUIRED`. The `(app)` layout runs `billing.access` and sends a `REQUIRED` organization to `/:org/billing/pay` (`apps/web/CLAUDE.md`; `features/billing-surfaces.ts`).
4. **Who pays.** Only `billing:write` (admins) starts Checkout. Other members see the pay page with a reminder button: `billing.remindAdmins` (`remind-operation.ts`) mails admins at most once an hour.
5. **Checkout.** `billing.startCheckout` is `CONFLICT` if already subscribed. `checkoutExternal` creates the Stripe customer on first use and a subscription-mode Checkout Session (`checkout-params.ts`): flexible billing mode, `automatic_tax`, tax id and billing address collected. Paying during the trial carries the rest of it (`trial_end`, or a billing anchor at trial end when under about two days remain), so nothing is charged early. A monthly plan carries the seat line; a yearly plan does not, and the monthly seat item is added afterwards by `syncSeats`.
6. **Return.** `billing.sync` (`sync-operation.ts`) reads the subscription back from Stripe when Checkout returns, so access opens before the webhook arrives.
7. **Webhook.** `apps/web/src/app/api/webhooks/stripe-billing/route.ts` uses `createBillingWebhookHandler` (`create-billing-webhook-handler.ts`): verifies `Stripe-Signature` against the secret in `BillingConfig` (503 until set, 401 bad signature, 400 not an event). `receiveBillingEvent` ignores unhandled types (`billing-event.ts`: `checkout.session.completed`, `customer.subscription.*`, `invoice.paid`, `invoice.payment_failed`), finds the organization by `stripeCustomerId` (the one cross-organization read), claims the event id in `ProviderEventReceipt` and runs `billing.applySignal` as SYSTEM. A failure releases the id so Stripe retries.
8. **Read back.** `billing.applySignal` ignores the payload's content: it fetches the subscription from Stripe, rejects one that belongs to another organization, and `applySubscription` writes the snapshot columns (status, interval, period end, cancel flag). A late event for an old subscription never replaces a live one (`supersedes`).
9. **Seats.** Seats are members plus pending invitations; capacity is 10 plus `extraSeats`. `claimSeat` (`claim-seat.ts`) runs inside invitation and domain-join transactions: `free`, `added` (when `autoAssignSeats` is on, `extraSeats` grows) or `held` (an admin approves or rejects). `billing.update` changes `autoAssignSeats` and `extraSeats` (never below seats in use). `syncSeats` sets the Stripe seat quantity after commit as a `followUp`; failure is logged (`billing.seatSyncFailed`) and the next change retries. Seats never drop by themselves.
10. **Portal.** `billing.openPortal` returns a Stripe Customer Portal link for card, invoices, plan and cancelling.

## Related

- ADR 0095 – Subscription plan, seats and the trial gate
- ADR 0091 – Bibi's own subscription billing with Stripe
- ADR 0058 – External effects after commit
- ADR 0015 – Platform operations
- `docs/specs/setup-checklist.md` (the plan item), `apps/web/CLAUDE.md` (routes and the gate)
