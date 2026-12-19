---
title: Payments and refunds
description: From a payment request to the pay page, card or Swish, the provider signal, booking in Fortnox or Visma, and how refunds and cancellations work.
sidebar:
  order: 31
---

- A `Payment` is a request against one receivable: a `SENT` deposit or a `SENT` invoice. A quote is never paid directly; accepting it leads to its deposit (ADR 0106).
- Every order is business or private (`buyerKind`); money needs a connected ledger (Fortnox or Visma), else `CONFLICT`. Stripe and Swish only collect.
- Provider calls run after commit in `external` (ADR 0058). The first succeeding attempt settles the payment; others are cancelled.
- Nothing stores a balance: paid = `SUCCEEDED` payments minus their `SUCCEEDED` refunds (ADR 0057).

## Pay: request to booked

```mermaid
sequenceDiagram
  actor Staff
  actor Customer
  participant Core as core (payment.*)
  participant Page as /pay/:token (web)
  participant Prov as Stripe or Swish
  participant Hook as webhook / applyProviderDelivery
  participant Ledger as Fortnox or Visma
  Staff->>Core: payment.create (or deposit.request)
  Core->>Core: insert PENDING Payment + publicToken
  Note over Core,Prov: external, after commit
  Core->>Prov: Stripe only: start checkout (key bibi-payment-id)
  Core-->>Staff: payment link /pay/:token
  Customer->>Page: open link
  Page->>Core: payment.getPublic (SYSTEM)
  Customer->>Page: choose method
  Page->>Core: payment.startAttempt (Swish starts here)
  Core->>Prov: start attempt
  Prov-->>Customer: hosted checkout or Swish request
  Customer->>Prov: pays
  Prov->>Hook: event / callback
  Hook->>Core: payment.applySignal (attempt.succeeded)
  Core->>Core: attempt + Payment SUCCEEDED
  Core->>Prov: cancel other open attempts
  Core->>Ledger: registerPayment on the invoice
```

## Refund and cancel

```mermaid
sequenceDiagram
  actor Staff
  participant Core as core (payment.refund)
  participant Prov as Stripe or Swish
  participant Hook as webhook
  participant Job as worker payment.refundRetry
  Staff->>Core: payment.refund (payment:refund)
  Core->>Core: lock Payment, write PaymentRefund PENDING
  Note over Core,Prov: external, after commit
  Core->>Prov: refund (idempotency key bibi-refund-id)
  alt definite refusal
    Core->>Core: refund FAILED
  else ambiguous failure
    Core->>Core: stays PENDING, UNAVAILABLE returned
  end
  Prov->>Hook: refund event
  Hook->>Core: payment.applySignal (refund.succeeded or failed)
  Core->>Core: refund SUCCEEDED, Payment REFUNDED when covered
  Job->>Core: every 15 min, refunds PENDING older than 15 min
  Core->>Prov: refundStatus, then signal or resend (MISSING)
```

## Payment state

```mermaid
stateDiagram-v2
  [*] --> PENDING: payment.create
  PENDING --> SUCCEEDED: attempt.succeeded
  PENDING --> FAILED: charge refused
  PENDING --> CANCELLED: payment.cancel
  SUCCEEDED --> REFUNDED: refunds cover the amount
```

## Steps

1. **Request.** `payment.create` (`features/payment/create-operation.ts`, `payment:write`) runs `insertPayment`: checks the charge target, `guardLedgerInvoice`, claims the receivable, sets the amount (default the open balance, never more), writes the `PENDING` row with `publicToken`, provider and connection from the routed method, and Bibi's application fee (`applicationFee`, `STRIPE_APPLICATION_FEE_BPS`).
2. **Start at provider.** `chargeAfterCommit` (`charge-after-commit.ts`) calls the provider only if its collect port is not `onDemand` (Stripe card) and stores a `PaymentAttempt` with link and expiry. A refused charge sets the payment `FAILED`. Idempotency key `bibi-payment-<id>`.
3. **Pay page.** `/pay/<token>` reads through SYSTEM-only `payment.getPublic`. Swish requests live minutes, so `payment.startAttempt` (`start-attempt-operation.ts`) starts them from the page: it locks the pending row, reuses a still-valid attempt for the method, and is `CONFLICT` once the payment is not `PENDING` or nothing is open. After a return from the provider the page shows a processing state and refreshes.
4. **Signal.** The webhook path (`providers/receive-webhook.ts`, `apply-delivery.ts`) normalizes the event; Swish's unsigned callback is re-read over mTLS first. `payment.applySignal` (`apply-signal-operation.ts`, SYSTEM only, on no surface) moves the attempt and payment, copying `method`, `provider`, `connectionId` from the attempt that paid. A payment never moves backwards, and a paid payment never moves an order's status.
5. **Overpayment.** Money on a second attempt of an already paid payment stays `SUCCEEDED`; `payment.overpaid` is logged and a `PAYMENT_RECEIVED` notification flagged `overpaid` tells staff to refund or keep it.
6. **After commit.** On `SUCCEEDED`, `closeAttempts` cancels the other open attempts at their providers, then `registerOnInvoice` (`register-on-invoice.ts`) books the payment on the provider invoice or the deposit's prepayment invoice (Fortnox `POST /3/invoicepayments`, Visma `POST /v2/customerinvoices/{id}/payments`). The booking is kept as a `SUCCEEDED` attempt under the provider's payment key so later syncs add nothing. A failed booking is logged (`payment.registerFailed`) and never undoes the payment.
7. **Other attempt outcomes.** A failed, expired or cancelled attempt ends only that attempt. Only `payment.cancel` (`PENDING` only) ends the payment; money that still arrives on it settles it anyway.
8. **Refund.** `payment.refund` (`refund-operation.ts`, `payment:refund`) locks the payment, checks at most what is left, writes the `PaymentRefund` `PENDING` (with the provider reference when derived from the key, as Swish does), and `refundAtProvider` sends it after commit. Definite refusals (`VALIDATION`, `CONFLICT`, `NOT_FOUND`, `FORBIDDEN`, `UNAUTHENTICATED`) mark it `FAILED`; `UNAVAILABLE` and `INTERNAL` keep it `PENDING` since the money may have left. A `MANUAL` payment is refunded at once and paid back outside Bibi. A payment booked on a provider invoice with no collect port is refunded in that provider.
9. **Refund retry.** The worker job `payment.refundRetry` (`apps/worker/src/jobs/payment-refund-retry.ts`, every 15 minutes, per organization as SYSTEM) runs `payment.retryRefunds`, then `invoice.retryCredits` (both `systemOnly`, through `execute`). A refund still `PENDING` after 15 minutes is read through `CollectPort.refundStatus`: settled becomes the same signal a webhook would send, `MISSING` is resent with the same key.
10. **Manual payments.** `payment.recordManual` records money paid outside providers and books it on the ledger invoice when the document lives there.

## Related

- ADR 0100 – Payment providers as ports
- ADR 0106 – The venue's accounting system issues every money document
- ADR 0090 – Order money through the venue's own providers
- ADR 0057 – Derived balance
- ADR 0058 – External effects after commit
- ADR 0028 – Payments with Stripe (amended by 0100)
- `docs/specs/payments.md`, `docs/specs/integrations.md`
