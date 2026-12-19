---
title: Invoicing and the accounting system
description: How invoices, prepayment invoices and credit notes are raised by Fortnox or Visma, how their payments come back, and how Bibi stays a mirror.
sidebar:
  order: 32
---

- Money needs exactly one connected ledger provider, Fortnox or Visma (ADR 0106, 0108). `deposit.create`, `deposit.request`, `invoice.create` and `payment.create` are `CONFLICT` without it (`requireLedger`, `features/payment/require-ledger.ts`).
- The accounting system raises and numbers every document. Bibi sends a frozen snapshot, stores the provider's `documentNumber`, and numbers nothing itself.
- A deposit is raised as a prepayment invoice; the final invoice deducts the paid deposits as rows of quantity -1 (ADR 0090, 0106).
- Bibi mirrors: Fortnox pushes events over a worker stream, Visma is polled every 15 minutes. Peppol is sent by the accounting system, never by Bibi; Bibi has no Peppol code.

## Raise and mirror

```mermaid
sequenceDiagram
  actor Staff
  participant Core as core (invoice.*)
  participant DB as Invoice
  participant Ledger as Fortnox or Visma
  participant Worker as apps/worker
  Staff->>Core: invoice.create (freezes lines + deposit deductions)
  Staff->>Core: invoice.send
  Core->>Core: resolveRoute INVOICE, fillBuyerReference
  Core->>DB: status SENT, provider + connectionId
  Note over Core,Ledger: external, after commit
  Core->>Ledger: issue (key bibi-invoice-id)
  Ledger-->>Core: document reference + url
  Core->>DB: providerReference, providerUrl
  Ledger->>Worker: Fortnox Topics event
  Worker->>Core: invoice.payment_recorded (via signal)
  Note over Worker,Ledger: Visma has no push
  Worker->>Core: provider.poll every 15 min, invoice.sync
  Core->>Ledger: listPayments (creditedMinor, registeredMinor)
  Core->>DB: payment INVOICE SUCCEEDED, attempt keyed by provider payment
```

## Credit and void

```mermaid
sequenceDiagram
  actor Staff
  participant Core as core
  participant Ledger as Fortnox or Visma
  participant Job as worker payment.refundRetry
  Staff->>Core: invoice.credit (full, lineIds or amountMinor)
  Core->>Core: lock invoice, CreditNote PENDING, lower amountDue
  Note over Core,Ledger: external, after commit
  Core->>Ledger: credit (key = credit note id)
  alt confirmed
    Core->>Core: CreditNote ISSUED + provider reference
  else definite refusal
    Core->>Core: CreditNote FAILED, credits nothing
  else no answer
    Core->>Core: stays PENDING (invoice.creditUnconfirmed)
    Job->>Core: invoice.retryCredits after 15 min
    Core->>Ledger: creditStatus
  end
```

## Invoice state

```mermaid
stateDiagram-v2
  [*] --> DRAFT: invoice.create
  DRAFT --> SENT: invoice.send
  DRAFT --> VOID: invoice.void
  SENT --> VOID: invoice.void (unpaid, not raised in ledger)
  SENT --> SENT: payments, credits (derived, no status change)
  VOID --> [*]
```

A deposit uses the same `ReceivableStatus` (`DRAFT`, `SENT`, `VOID`) and is raised as a prepayment invoice when sent.

## Steps

1. **Create.** `invoice.create` (`features/invoice/create-operation.ts`) freezes the order's priced lines (ADR 0052) and one `InvoiceDeposit` per deposit with something paid (`deduct-deposits.ts`). `amountDueMinor` = total incl. VAT minus deductions minus credit notes; that is what payments settle.
2. **Send.** `invoice.send` (`lifecycle-operations.ts`) takes the buyer's reference from the order if missing (a customer that requires one is `VALIDATION` without it), moves it to `SENT`, and stores the INVOICE route's provider and connection. Without a connected accounting system (`requireLedger`) it is `CONFLICT` and stays `DRAFT` (ADR 0106).
3. **Issue.** After commit, `issueInProvider` (`features/invoice/issue-in-provider.ts`) builds an `InvoiceSnapshot` (`invoice-snapshot.ts`) and calls `InvoicingPort.issue`. A failed raise leaves the invoice `SENT` without a reference; `invoice.sync` raises it again. Bibi's reference on the provider's document is `Order #<reference>`. Rows are posted to `AccountMapping` accounts (ADR 0123): one row per VAT rate for a bundle, deductions as quantity -1 with a positive price on the Deposits mapping. The customer is found by organisation number, then email, then name, and created as a company or private person from the order's effective `buyerKind`.
4. **Prepayment invoices.** A deposit sent while the INVOICE route is a ledger is raised there after commit (`features/deposit/deposit-provider.ts`): rows per VAT rate of `Deposit.vatRows`, excl. VAT, on the advances account. A card, Swish or manual payment on it is booked there by `registerOnInvoice`; a deposit whose raise failed is raised before its first payment is booked. `deposit.void` credits it in full.
5. **Payments back.** Fortnox: the Topics stream (`providers/fortnox/stream/`, run by `apps/worker/src/provider-streams.ts`) pushes events; on worker start a gap over the replay window triggers a catch-up that re-reads every `SENT` Fortnox invoice. Visma: `provider.poll` calls `sweepProviderInvoices` (`providers/sweep-invoices.ts`) which runs `invoice.sync` for every `SENT` invoice and `syncDepositWithProvider` for every `SENT` deposit. `invoice.sync` calls `listPayments` and applies each as `invoice.payment_recorded` or `invoice.payment_removed`.
6. **Visma arithmetic.** Visma reports only what is left to pay, so `listPayments` gets `creditedMinor` (the `ISSUED` credit notes) and `registeredMinor` (card, Swish or manual payments Bibi booked there) and subtracts both, else a credit or Bibi's own booking would read as money received.
7. **Ledger guard.** An invoice raised in a ledger takes only payments that provider can book (`checkLedgerAccepts`, `features/payment/register-on-invoice.ts`). Both built ledgers implement `registerPayment`. When a provider-side payment closes an invoice, open card and Swish attempts on it are closed (`invoice.applySignal`).
8. **Credit.** `invoice.credit` (`credit-operation.ts`, `payment:write`) locks the invoice, writes a `CreditNote` with frozen lines and no Bibi number, and `creditAtProvider` sends it after commit. `PENDING` becomes `ISSUED` or `FAILED`; in Bibi only it is `ISSUED` at once. `invoice.retryCredits` (`retry-credits-operation.ts`, SYSTEM only) reads credits `PENDING` or deposits with `creditPendingAt` older than 15 minutes through `InvoicingPort.creditStatus`, and resends only a credit the provider never received. A provider without `creditStatus` waits for staff, since a resend could credit twice. Money already paid is returned with `payment.refund`.
9. **Void.** `invoice.void` only voids in Bibi: `CONFLICT` once anything is paid or once the invoice is raised in the accounting system. A void at the provider arrives as `invoice.voided` and moves the invoice to `VOID`.
10. **Setup issues.** `AccountMapping` problems (`ACCOUNT_MISSING`, `ADVANCES_CODING_MISSING`, `REVENUE_CODING_MISSING`, `ACCOUNTS_UNAVAILABLE`) are derived on read; Deposits and Default revenue must be mapped or sending is `CONFLICT`. Visma codes rows by articles Bibi creates on first use.

## Related

- ADR 0106 – The venue's accounting system issues every money document
- ADR 0108 – One accounting system at a time
- ADR 0100 – Payment providers as ports
- ADR 0090 – Order money through the venue's own providers
- ADR 0093 – VAT on deposits
- ADR 0123 – Account mappings
- ADR 0105 – Buyer reference on the order
- ADR 0052 – Quotes and invoices are snapshots of lines
- `docs/specs/payments.md` (Invoices and credit notes, Ledger providers, Inbound events), `docs/specs/integrations.md`, `docs/runbooks/visma.md`
