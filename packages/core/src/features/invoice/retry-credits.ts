import { getLogger } from "@bibi/logger";
import type { InvoicingPort, ProviderAuth } from "../../providers/types";
import { nowOf } from "../../time/now";
import { invoiceProviderCall, type ProviderCallContext } from "./invoice-provider";

/** A credit still unconfirmed this long is read at the provider again (the refund retry window). */
export const CREDIT_RETRY_AFTER_MS = 15 * 60_000;
const BATCH = 100;

export type CreditRetryOutcome = { issued: number; failed: number; waiting: number };

type Call = { invoicing: InvoicingPort; auth: ProviderAuth };
type Settled = "issued" | "failed" | "waiting";

type ResolveInput = {
  call: Call;
  /** The credited document at the provider. */
  documentReference: string;
  /** The document's credits already recorded, never the lost one. */
  known: readonly string[];
  amountMinor: number;
  reason: string | null;
  idempotencyKey: string;
};

/**
 * Reads the credit at the provider and sends it again only when the provider never got it, so a
 * lost answer never credits twice. Without `creditStatus` it waits for staff. The new reference,
 * or null while it waits; `failed` on a definite refusal.
 */
async function resolveCredit({ call, documentReference, known, ...credit }: ResolveInput) {
  const { invoicing, auth } = call;
  if (!invoicing.creditStatus) return { outcome: "waiting" as Settled, reference: null };
  const state = await invoicing.creditStatus({
    auth,
    providerReference: documentReference,
    amountMinor: credit.amountMinor,
    known,
  });
  if (!state.ok) return { outcome: "waiting" as Settled, reference: null };
  if (state.value.status === "ISSUED") {
    return { outcome: "issued" as Settled, reference: state.value.providerReference };
  }
  const sent = await invoicing.credit({ auth, providerReference: documentReference, ...credit });
  if (sent.ok) return { outcome: "issued" as Settled, reference: sent.value.providerReference };
  const code = sent.error.code;
  return {
    outcome: (code === "UNAVAILABLE" || code === "INTERNAL" ? "waiting" : "failed") as Settled,
    reference: null,
  };
}

type RetryInput = { context: ProviderCallContext };
type StepInput = RetryInput & { outcome: CreditRetryOutcome };

const retryBefore = ({ context }: RetryInput) =>
  new Date(nowOf({ context }).getTime() - CREDIT_RETRY_AFTER_MS);

const dueNotesWhere = ({ context }: RetryInput) =>
  ({
    status: "PENDING",
    createdAt: { lt: retryBefore({ context }) },
    provider: { not: null },
  }) as const;

const dueDepositsWhere = ({ context }: RetryInput) =>
  ({
    status: "VOID",
    creditPendingAt: { lt: retryBefore({ context }) },
    providerReference: { not: null },
  }) as const;

/** How many credit notes and deposit credits are unconfirmed past the retry window. */
export async function countDueCredits({ context }: RetryInput): Promise<number> {
  const [notes, deposits] = await Promise.all([
    context.db.creditNote.count({ where: dueNotesWhere({ context }) }),
    context.db.deposit.count({ where: dueDepositsWhere({ context }) }),
  ]);
  return notes + deposits;
}

/** Invoice credit notes left PENDING by an unanswered call (ADR 0100). */
async function retryCreditNotes({ context, outcome }: StepInput) {
  const notes = await context.db.creditNote.findMany({
    where: dueNotesWhere({ context }),
    include: {
      invoice: {
        include: {
          creditNotes: { where: { status: "ISSUED" }, select: { providerReference: true } },
        },
      },
    },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    take: BATCH,
  });
  for (const note of notes) {
    const { invoice } = note;
    if (!invoice.providerReference) continue;
    const call = await invoiceProviderCall({ context, invoice });
    if (!call.ok) {
      outcome.waiting++;
      continue;
    }
    const done = await resolveCredit({
      call: call.value,
      documentReference: invoice.providerReference,
      known: invoice.creditNotes.flatMap((c) => (c.providerReference ? [c.providerReference] : [])),
      amountMinor: note.amountMinor,
      reason: note.reason,
      idempotencyKey: `bibi-credit-${note.id}`,
    });
    outcome[done.outcome]++;
    if (done.outcome === "waiting") continue;
    await context.db.creditNote.updateMany({
      where: { id: note.id, status: "PENDING" },
      data:
        done.outcome === "issued"
          ? { status: "ISSUED", issuedAt: nowOf({ context }), providerReference: done.reference }
          : { status: "FAILED" },
    });
  }
}

/** Deposits whose prepayment invoice's credit on void was left unconfirmed (ADR 0106). */
async function retryDepositCredits({ context, outcome }: StepInput) {
  const deposits = await context.db.deposit.findMany({
    where: dueDepositsWhere({ context }),
    orderBy: [{ creditPendingAt: "asc" }, { id: "asc" }],
    take: BATCH,
  });
  for (const deposit of deposits) {
    const call = await invoiceProviderCall({ context, invoice: deposit });
    if (!call.ok || !deposit.providerReference) {
      outcome.waiting++;
      continue;
    }
    const done = await resolveCredit({
      call: call.value,
      documentReference: deposit.providerReference,
      known: [],
      amountMinor: deposit.amountMinor,
      reason: "Deposit voided",
      idempotencyKey: `bibi-deposit-void-${deposit.id}`,
    });
    outcome[done.outcome]++;
    if (done.outcome === "issued") {
      await context.db.deposit.updateMany({
        where: { id: deposit.id },
        data: { creditPendingAt: null },
      });
    } else if (done.outcome === "failed") {
      getLogger().warn({ event: "deposit.creditFailed", depositId: deposit.id });
    }
  }
}

/**
 * Every credit note and deposit credit left unconfirmed for 15 minutes, read at its provider and
 * settled, or sent again when the provider never got it. Run by `invoice.retryCredits`.
 */
export async function resolveDueCredits({ context }: RetryInput): Promise<CreditRetryOutcome> {
  const outcome: CreditRetryOutcome = { issued: 0, failed: 0, waiting: 0 };
  await retryCreditNotes({ context, outcome });
  await retryDepositCredits({ context, outcome });
  return outcome;
}
