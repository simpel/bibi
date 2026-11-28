import { ok, type Result } from "../../errors/result";
import type { OperationContext } from "../../operations/types";
import { conflict, notFound } from "../../shared/errors";
import type { AcceptanceMethod, QuoteDto, QuoteStatus } from "./schema";
import { loadQuote } from "./to-quote-dto";
import { checkQuoteTransition } from "./transitions";

export type QuoteMoveExtra = {
  acceptedBy?: string | null;
  acceptedAt?: Date;
  acceptanceMethod?: AcceptanceMethod;
  acceptedByName?: string;
  customerMessage?: string | null;
};

export type MoveQuoteInput = {
  context: Pick<OperationContext, "db" | "permissions" | "recordChange">;
  before: QuoteDto;
  to: QuoteStatus;
  /** More columns set in the same update, e.g. who accepted or the customer's message. */
  extra?: QuoteMoveExtra;
};

/**
 * The one place a quote's status changes: checks the state machine and that nobody moved it
 * meanwhile (`CONFLICT` otherwise),
 * stamps `statusChangedAt` and records the change in the audit log.
 */
export async function moveQuote({
  context,
  before,
  to,
  extra,
}: MoveQuoteInput): Promise<Result<QuoteDto>> {
  const allowed = checkQuoteTransition({ from: before.quoteStatus, to });
  if (!allowed.ok) return allowed;
  // Only from the status it was read in: a concurrent answer that moved it first wins.
  const moved = await context.db.quote.updateMany({
    where: { id: before.id, quoteStatus: before.quoteStatus },
    data: { quoteStatus: to, statusChangedAt: new Date(), ...extra },
  });
  if (moved.count === 0) return conflict({ message: "The quote was changed at the same time" });
  const quote = await loadQuote({ context, id: before.id });
  if (!quote) return notFound({ entity: "Quote" });
  context.recordChange({ entityType: "quote", entityId: before.id, before, after: quote });
  return ok({ value: quote });
}
