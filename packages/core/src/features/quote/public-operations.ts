import { ok, type Result } from "../../errors/result";
import { defineOperation } from "../../operations/define-operation";
import type { OperationContext } from "../../operations/types";
import { conflict, invalid, notFound } from "../../shared/errors";
import { nowOf } from "../../time/now";
import { notifyQuoteAnswered } from "../notification/quote-follow-ups";
import { recordAcceptance } from "./accept-flow";
import { moveOnQuoteEvent } from "./move-on-event";
import { moveQuote } from "./move-quote";
import {
  PublicQuoteAcceptInputSchema,
  PublicQuoteDeclineInputSchema,
  PublicQuoteInputSchema,
  PublicQuoteRequestChangesInputSchema,
  PublicQuoteSchema,
} from "./public-schema";
import { publicState, quoteByToken, toPublicQuote } from "./public-view";
import type { QuoteDto } from "./schema";
import { loadQuote } from "./to-quote-dto";

type Ctx = { context: OperationContext };

/**
 * The quote a customer may answer (ADR 0124): only the newest SENT version, while valid. An
 * unknown token is NOT_FOUND; an answered, superseded or expired version is CONFLICT.
 */
async function openQuote({ context, token }: Ctx & { token: string }): Promise<Result<QuoteDto>> {
  const row = await quoteByToken({ context, token });
  if (!row) return notFound({ entity: "Quote" });
  if (publicState({ context, quote: row }) !== "OPEN") {
    return conflict({ message: "The quote can no longer be answered" });
  }
  const quote = await loadQuote({ context, id: row.id });
  return quote ? ok({ value: quote }) : notFound({ entity: "Quote" });
}

/** The page after an answer: the same view `quote.publicView` gives. */
async function pageOf({ context, token }: Ctx & { token: string }) {
  const row = await quoteByToken({ context, token });
  const page = row ? await toPublicQuote({ context, quote: row }) : null;
  return page ? ok({ value: page }) : notFound({ entity: "Quote" });
}

const Public = {
  output: PublicQuoteSchema,
  systemOnly: true,
  approval: false,
  entityType: "quote",
} as const;

export const viewPublicQuote = defineOperation({
  ...Public,
  name: "quote.publicView",
  kind: "query",
  description: "A sent quote by its page token, as the customer's quote page shows it.",
  input: PublicQuoteInputSchema,
  permission: "quote:read",
  handler: async ({ input, context }) => pageOf({ context, token: input.token }),
});

export const acceptPublicQuote = defineOperation({
  ...Public,
  name: "quote.publicAccept",
  kind: "command",
  description: "The customer accepts the quote on the quote page, with their name and picks.",
  input: PublicQuoteAcceptInputSchema,
  permission: "quote:write",
  followUp: notifyQuoteAnswered,
  handler: async ({ input, context }) => {
    const before = await openQuote({ context, token: input.token });
    if (!before.ok) return before;
    // Picks only among the options the customer received, not ones added since.
    const offered = new Set(before.value.lines.map((line) => line.lineId));
    const unknown = input.chosenLineIds.findIndex((id) => !offered.has(id));
    if (unknown >= 0) {
      const message = "The option is not on this quote";
      return invalid({ message, issues: [{ path: `chosenLineIds.${unknown}`, message }] });
    }
    const extra = {
      acceptedBy: null,
      acceptedAt: nowOf({ context }),
      acceptanceMethod: "CUSTOMER_LINK",
      acceptedByName: input.name,
    } as const;
    const accepted = await recordAcceptance({
      ...{ context, before: before.value, chosenLineIds: input.chosenLineIds, extra },
      skipBlockedMove: true,
    });
    if (!accepted.ok) return accepted;
    return pageOf({ context, token: input.token });
  },
});

export const requestPublicQuoteChanges = defineOperation({
  ...Public,
  name: "quote.publicRequestChanges",
  kind: "command",
  description: "The customer asks for changes to the quote on the quote page.",
  input: PublicQuoteRequestChangesInputSchema,
  permission: "quote:write",
  followUp: notifyQuoteAnswered,
  handler: async ({ input, context }) => {
    const before = await openQuote({ context, token: input.token });
    if (!before.ok) return before;
    const extra = { customerMessage: input.message };
    const moved = await moveQuote({
      context,
      before: before.value,
      to: "CHANGES_REQUESTED",
      extra,
    });
    if (!moved.ok) return moved;
    const event = await moveOnQuoteEvent({
      ...{ context, orderId: before.value.orderId, event: "QUOTE_CHANGES_REQUESTED" },
      skipBlocked: true,
    });
    if (!event.ok) return event;
    return pageOf({ context, token: input.token });
  },
});

export const declinePublicQuote = defineOperation({
  ...Public,
  name: "quote.publicDecline",
  kind: "command",
  description: "The customer declines the quote on the quote page, with an optional reason.",
  input: PublicQuoteDeclineInputSchema,
  permission: "quote:write",
  followUp: notifyQuoteAnswered,
  handler: async ({ input, context }) => {
    const before = await openQuote({ context, token: input.token });
    if (!before.ok) return before;
    const extra = { customerMessage: input.reason || null };
    const moved = await moveQuote({ context, before: before.value, to: "DECLINED", extra });
    if (!moved.ok) return moved;
    return pageOf({ context, token: input.token });
  },
});

/** The customer's answers on the quote page (ADR 0124); run only through `runQuoteCustomer`. */
export const publicQuoteOperations = [
  viewPublicQuote,
  acceptPublicQuote,
  requestPublicQuoteChanges,
  declinePublicQuote,
];
