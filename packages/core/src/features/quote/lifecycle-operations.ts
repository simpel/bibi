import { defineOperation } from "../../operations/define-operation";
import { notFound } from "../../shared/errors";
import { nowOf } from "../../time/now";
import { recordAcceptance } from "./accept-flow";
import { moveQuote } from "./move-quote";
import {
  QuoteAcceptInputSchema,
  QuoteIdInputSchema,
  QuoteSchema,
  type QuoteStatus,
} from "./schema";
import { loadQuote } from "./to-quote-dto";

type CloseInput = { name: string; to: QuoteStatus; description: string };

/** A command that moves a SENT or SUPERSEDED quote to a final status; else `CONFLICT`. */
const closeQuote = ({ name, to, description }: CloseInput) =>
  defineOperation({
    name,
    kind: "command",
    description,
    input: QuoteIdInputSchema,
    output: QuoteSchema,
    permission: "quote:write",
    handler: async ({ input: { id }, context }) => {
      const before = await loadQuote({ context, id });
      if (!before) return notFound({ entity: "Quote" });
      return moveQuote({ context, before, to });
    },
  });

export const declineQuote = closeQuote({
  name: "quote.decline",
  to: "DECLINED",
  description:
    "Record that the customer declined a SENT or SUPERSEDED quote (ADR 0022). The order stays open: make a " +
    "new version with quote.revise or move the order to a closing status. Any other status is a CONFLICT.",
});

export const expireQuote = closeQuote({
  name: "quote.expire",
  to: "EXPIRED",
  description:
    "Expire a SENT or SUPERSEDED quote the customer did not accept in time (ADR 0022). A new version can " +
    "then be made with quote.revise. Any other status is a CONFLICT.",
});

export const acceptQuote = defineOperation({
  name: "quote.accept",
  kind: "command",
  description:
    "Record that the customer accepted a SENT quote, or a still valid SUPERSEDED one (ADR 0022, " +
    "0116). For a SUPERSEDED quote the customer chose an older version: the order is restored " +
    "to the version it was sent as (orderVersion.restore, needs program:write) and the newer " +
    "SENT quote is declined. Stores who recorded it " +
    "(`acceptedBy`), when (`acceptedAt`) and `acceptanceMethod` MANUAL, and creates no other " +
    "record. The order must not be in a closing status. The order moves into the status with " +
    "the QUOTE_ACCEPTED event, if there is one and the organization allows the move from its " +
    "current status (needs order:write); its lines move through that status's grid. A blocked " +
    "move fails the accept without any change. Any other starting status is a CONFLICT. " +
    "chosenLineIds records the customer's pick per alternative group first (ADR 0052): the " +
    "other options are released, as alternativeGroup.choose does.",
  input: QuoteAcceptInputSchema,
  output: QuoteSchema,
  permission: "quote:write",
  handler: async ({ input: { id, chosenLineIds = [] }, context }) => {
    const before = await loadQuote({ context, id });
    if (!before) return notFound({ entity: "Quote" });
    const extra = {
      acceptedBy: context.actor.userId,
      acceptedAt: nowOf({ context }),
      acceptanceMethod: "MANUAL",
    } as const;
    return recordAcceptance({ context, before, chosenLineIds, extra });
  },
});
