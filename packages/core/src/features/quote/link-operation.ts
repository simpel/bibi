import { ok } from "../../errors/result";
import { defineOperation } from "../../operations/define-operation";
import { notFound } from "../../shared/errors";
import { quoteUrl } from "./mail-message";
import { QuoteIdInputSchema, QuoteLinkSchema } from "./schema";

/**
 * The customer's quote page of one sent version (ADR 0124), for staff to share themselves. Needs
 * `quote:write`: the link lets anyone who has it answer the quote.
 */
export const getQuoteLink = defineOperation({
  name: "quote.link",
  kind: "query",
  description:
    "The link to the customer's quote page for a sent quote version, where the customer " +
    "accepts, asks for changes or declines (ADR 0124). null on a DRAFT. Anyone with the link " +
    "can answer the quote, so share it only with the customer. Needs quote:write.",
  input: QuoteIdInputSchema,
  output: QuoteLinkSchema,
  permission: "quote:write",
  handler: async ({ input, context }) => {
    const row = await context.db.quote.findFirst({
      where: { id: input.id },
      select: { publicToken: true },
    });
    if (!row) return notFound({ entity: "Quote" });
    const url = row.publicToken ? quoteUrl({ token: row.publicToken }) : null;
    return ok({ value: { url } });
  },
});
