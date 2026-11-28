import { z } from "zod";
import { PageInputShape } from "../../shared/page-input";
import { RecordStatusSchema } from "../../shared/record-status";
import { OrderLineSchema } from "./order-line-schema";

/**
 * The quote's fixed status (ADR 0022); the allowed moves are in `transitions.ts`. SUPERSEDED: a
 * newer version was sent, still acceptable until its validity passes (ADR 0116).
 * CHANGES_REQUESTED: the customer asked for changes on the quote page, final for the version
 * (ADR 0124).
 */
export const QUOTE_STATUSES = [
  "DRAFT",
  "SENT",
  "ACCEPTED",
  "DECLINED",
  "EXPIRED",
  "SUPERSEDED",
  "CHANGES_REQUESTED",
] as const;
export const QuoteStatusSchema = z.enum(QUOTE_STATUSES);

/** How an acceptance was recorded: by staff, or by the customer on the quote page (ADR 0124). */
export const ACCEPTANCE_METHODS = ["MANUAL", "CUSTOMER_LINK"] as const;
export const AcceptanceMethodSchema = z.enum(ACCEPTANCE_METHODS);

/** How a line differs from the previous version of the quote. */
export const LINE_CHANGES = ["ADDED", "CHANGED", "UNCHANGED"] as const;
export const LineChangeSchema = z.enum(LINE_CHANGES);

export const QuoteLineSchema = OrderLineSchema.extend({
  change: LineChangeSchema.nullable().describe(
    "Against the previous version: ADDED, CHANGED or UNCHANGED; null on version 1",
  ),
  changedFields: z
    .array(z.string())
    .describe("The line properties that differ from the previous version (CHANGED only)"),
});

export const QuoteSchema = z.object({
  id: z.string(),
  organizationId: z.string(),
  orderId: z.string(),
  version: z.number().int().describe("1 for the first quote of the order, then +1 per version"),
  previousId: z.string().nullable().describe("The version this one was made from"),
  versionId: z
    .string()
    .nullable()
    .describe("orderVersion.get: the order version it was sent as (ADR 0116); null on a DRAFT"),
  /** Changed only by the quote's own commands (`quote.send`, `quote.accept`, …). */
  quoteStatus: QuoteStatusSchema,
  validUntil: z.date().nullable(),
  terms: z.string().nullable(),
  totalExclVatMinor: z
    .number()
    .int()
    .describe("Sum of the lines excl. VAT, minor units; frozen when sent, live on a DRAFT"),
  totalInclVatMinor: z.number().int().describe("Sum of the lines incl. VAT, minor units"),
  totalIsFrom: z
    .boolean()
    .describe(
      'The totals are "from" prices: some alternative group is not chosen, so it counts its ' +
        "cheapest option (ADR 0052)",
    ),
  statusChangedAt: z.date(),
  acceptedBy: z.string().nullable().describe("User id of who recorded the acceptance"),
  acceptedAt: z.date().nullable().describe("When the acceptance was recorded"),
  acceptanceMethod: AcceptanceMethodSchema.nullable().describe(
    "How the acceptance was recorded: MANUAL by staff, CUSTOMER_LINK on the quote page",
  ),
  acceptedByName: z
    .string()
    .nullable()
    .describe("CUSTOMER_LINK: the name the customer typed to accept (ADR 0124)"),
  customerMessage: z
    .string()
    .nullable()
    .describe(
      "The customer's message from the quote page: the changes asked for (CHANGES_REQUESTED) " +
        "or the reason for declining (DECLINED); null when none",
    ),
  reminderSentAt: z
    .date()
    .nullable()
    .describe("When the customer was reminded before validUntil; null = not yet"),
  lines: z
    .array(QuoteLineSchema)
    .describe("A DRAFT: the order's priced lines now (live). Sent: the frozen snapshot"),
  removedLines: z
    .array(OrderLineSchema)
    .describe("Lines of the previous version that this version no longer has"),
  differsFromOrder: z
    .boolean()
    .nullable()
    .describe("ACCEPTED only: the order's priced lines differ from this snapshot; else null"),
  orderChanges: z
    .array(QuoteLineSchema)
    .describe("ACCEPTED only: the order's lines now that are ADDED or CHANGED against it"),
  orderRemovedLines: z
    .array(OrderLineSchema)
    .describe("ACCEPTED only: accepted lines the order no longer has (removed or unpriced)"),
  status: RecordStatusSchema,
  createdAt: z.date(),
  updatedAt: z.date(),
  createdBy: z.string().nullable(),
});

const QuoteTermsShape = {
  validUntil: z.coerce
    .date()
    .nullish()
    .describe("Last day the customer can accept, ISO 8601; required to send"),
  terms: z.string().trim().max(10_000).nullish().describe("Terms text shown on the quote"),
};

export const QuoteCreateInputSchema = z.object({
  orderId: z.string().min(1).describe("Id of the open order the quote answers (order.list)"),
  ...QuoteTermsShape,
});

/**
 * Status is not here: it changes only through the quote's own commands. Lines are not here either:
 * they are the order's lines (line.update), ADR 0052.
 */
export const QuoteUpdateInputSchema = z.object({ id: z.string().min(1), ...QuoteTermsShape });

export const QuoteIdInputSchema = z.object({ id: z.string().min(1) });

export const QuoteSendInputSchema = z.object({
  id: z.string().min(1),
  notify: z
    .boolean()
    .optional()
    .describe(
      "true (default): email the order's contact a link to the quote page (ADR 0124); false: " +
        "send without email and share the link from quote.link",
    ),
});

export const QuoteLinkSchema = z.object({
  url: z
    .string()
    .nullable()
    .describe("The customer's quote page; null on a DRAFT (it gets a link when sent)"),
});

export const QuoteAcceptInputSchema = z.object({
  id: z.string().min(1),
  chosenLineIds: z
    .array(z.string().min(1))
    .max(20)
    .optional()
    .describe(
      "The options the customer picked: per alternative group of the order not yet chosen, " +
        "the id of one of its lines (alternativeGroup.list optionLineIds). The other options " +
        "are released, as alternativeGroup.choose does",
    ),
});

export const QuoteListInputSchema = z.object({
  orderId: z.string().optional().describe("Only the versions of this order's quote"),
  quoteStatus: QuoteStatusSchema.optional().describe("Only quotes with this status"),
  ...PageInputShape,
});

export const QuoteListOutputSchema = z.object({
  items: z.array(QuoteSchema),
  nextCursor: z.string().nullable(),
});

export type QuoteStatus = z.infer<typeof QuoteStatusSchema>;
export type AcceptanceMethod = z.infer<typeof AcceptanceMethodSchema>;
export type LineChange = z.infer<typeof LineChangeSchema>;
export type QuoteLineDto = z.infer<typeof QuoteLineSchema>;
export type QuoteDto = z.infer<typeof QuoteSchema>;
export type QuoteCreateInput = z.infer<typeof QuoteCreateInputSchema>;
export type QuoteUpdateInput = z.infer<typeof QuoteUpdateInputSchema>;
export type QuoteIdInput = z.infer<typeof QuoteIdInputSchema>;
export type QuoteSendInput = z.infer<typeof QuoteSendInputSchema>;
export type QuoteAcceptInput = z.infer<typeof QuoteAcceptInputSchema>;
export type QuoteListInput = z.infer<typeof QuoteListInputSchema>;
