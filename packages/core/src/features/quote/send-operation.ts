import { ok, type Result } from "../../errors/result";
import { defineOperation } from "../../operations/define-operation";
import type { OperationContext } from "../../operations/types";
import { notFound } from "../../shared/errors";
import { nowOf } from "../../time/now";
import { versionForQuote } from "../order-version/capture";
import { newPublicToken } from "../payment/public-token";
import { checkLinesReadable } from "./check-lines-readable";
import { checkPricedLines } from "./check-priced-lines";
import { type DerivedLine, deriveOrderLines } from "./derive-lines";
import { freezeLines } from "./freeze-lines";
import { mailQuote } from "./mail-message";
import { moveOnQuoteEvent } from "./move-on-event";
import { moveQuote } from "./move-quote";
import { loadOpenOrder } from "./quote-rules";
import { type QuoteDto, QuoteSchema, QuoteSendInputSchema } from "./schema";
import { supersedeOthers } from "./supersede";
import { loadQuote } from "./to-quote-dto";
import { checkQuoteTransition } from "./transitions";
import { resolveValidity } from "./validity";

type SendableInput = {
  context: OperationContext;
  quote: QuoteDto;
  lines: readonly DerivedLine[];
};

/**
 * Sent with at least one priced line, each with a quantity and VAT, and a validity within the
 * organization's quote validity days (empty = the last of them, ADR 0124).
 */
async function checkSendable({ context, quote, lines }: SendableInput): Promise<Result<Date>> {
  const priced = checkPricedLines({ lines, what: "A quote" });
  if (!priced.ok) return priced;
  return resolveValidity({ context, validUntil: quote.validUntil });
}

export const sendQuote = defineOperation({
  name: "quote.send",
  kind: "command",
  description:
    "Mark a DRAFT quote as SENT to the customer (ADR 0022, 0052). Freezes the order's priced " +
    "lines as the quote's snapshot: one order line per line with its effective price, VAT, " +
    "tags and totals; later line changes never touch it. It needs at least one priced line, " +
    "each with a quantity and VAT, and the order must not be in a closing status. validUntil " +
    "may be at most the organization's quoteValidityDays ahead (organizationProfile.get); empty " +
    "becomes the end of the last of those days. By default the order's contact is emailed a " +
    "link to the quote page, where they accept, ask for changes or decline (ADR 0124); " +
    "notify false skips the email (share the link from quote.link). Older SENT versions become SUPERSEDED (still acceptable). The quote points " +
    "at the order version it was sent as (versionId, orderVersion.get). Any other " +
    "starting status is a CONFLICT. Needs program:read and item:read (the lines are copied).",
  input: QuoteSendInputSchema,
  output: QuoteSchema,
  permission: "quote:write",
  // The customer's email goes out only after the commit (ADR 0058).
  external: async ({ input, output, context }) => {
    if (input.notify !== false) await mailQuote({ context, quoteId: output.id, kind: "sent" });
    return ok({ value: output });
  },
  externalOptional: true,
  handler: async ({ input, context }) => {
    const { id } = input;
    const readable = checkLinesReadable({ context, path: "id" });
    if (!readable.ok) return readable;
    const before = await loadQuote({ context, id });
    if (!before) return notFound({ entity: "Quote" });
    const allowed = checkQuoteTransition({ from: before.quoteStatus, to: "SENT" });
    if (!allowed.ok) return allowed;
    const { orderId } = before;
    const lines = (await deriveOrderLines({ context, orderIds: [orderId] })).get(orderId) ?? [];
    const sendable = await checkSendable({ context, quote: before, lines });
    if (!sendable.ok) return sendable;
    const order = await loadOpenOrder({ context, orderId });
    if (!order.ok) return order;
    const superseded = await supersedeOthers({ context, quote: before });
    if (!superseded.ok) return superseded;
    const frozen = await freezeLines({ context, quoteId: id, lines: lines.map((d) => d.line) });
    if (!frozen.ok) return frozen;
    // The order version it is sent as, sealed by this quote (ADR 0116).
    const version = await versionForQuote({ context, orderId });
    // The validity and the customer's page token are set as it is sent (ADR 0124).
    await context.db.quote.update({
      where: { id },
      data: {
        validUntil: sendable.value,
        publicToken: newPublicToken(),
        // Sent without email, staff share the link: the system mails no reminder either.
        ...(input.notify === false ? { reminderSentAt: nowOf({ context }) } : {}),
        ...(version ? { versionId: version.id } : {}),
      },
    });
    const sent = await moveQuote({ context, before, to: "SENT" });
    if (!sent.ok) return sent;
    const moved = await moveOnQuoteEvent({ context, orderId, event: "QUOTE_SENT" });
    return moved.ok ? sent : moved;
  },
});
