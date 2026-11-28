import { ok, type Result } from "../../errors/result";
import type { OperationContext } from "../../operations/types";
import { chooseOnAccept } from "../alternative-group/choose-on-accept";
import { prepareSupersededAccept } from "./accept-superseded";
import { moveOnQuoteEvent } from "./move-on-event";
import { moveQuote, type QuoteMoveExtra } from "./move-quote";
import { loadOpenOrder } from "./quote-rules";
import type { QuoteDto } from "./schema";
import { checkQuoteTransition } from "./transitions";

export type RecordAcceptanceInput = {
  context: OperationContext;
  before: QuoteDto;
  chosenLineIds: readonly string[];
  /** Who accepted and how: staff (`MANUAL`) or the customer (`CUSTOMER_LINK`). */
  extra: QuoteMoveExtra;
  /** The customer's acceptance never fails on the organization's move rules (ADR 0124). */
  skipBlockedMove?: boolean;
};

/**
 * One acceptance, by staff (`quote.accept`) or the customer (`quote.publicAccept`): the state
 * machine, an open order, a superseded version restored (ADR 0116), the picks per alternative
 * group (ADR 0052), the status move, then the order into its `QUOTE_ACCEPTED` status (ADR 0043).
 */
export async function recordAcceptance({
  context,
  before,
  chosenLineIds,
  extra,
  skipBlockedMove = false,
}: RecordAcceptanceInput): Promise<Result<QuoteDto>> {
  const allowed = checkQuoteTransition({ from: before.quoteStatus, to: "ACCEPTED" });
  if (!allowed.ok) return allowed;
  const order = await loadOpenOrder({ context, orderId: before.orderId });
  if (!order.ok) return order;
  const prepared = await prepareSupersededAccept({ context, quote: before });
  if (!prepared.ok) return prepared;
  const chosen = await chooseOnAccept({ context, orderId: before.orderId, chosenLineIds });
  if (!chosen.ok) return chosen;
  const accepted = await moveQuote({ context, before, to: "ACCEPTED", extra });
  if (!accepted.ok) return accepted;
  const moved = await moveOnQuoteEvent({
    ...{ context, orderId: before.orderId, event: "QUOTE_ACCEPTED" },
    skipBlocked: skipBlockedMove,
  });
  return moved.ok ? ok({ value: accepted.value }) : moved;
}
