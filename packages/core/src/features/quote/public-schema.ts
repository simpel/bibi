import { z } from "zod";
import { PublicBrandSchema } from "../organization-profile/public-brand-schema";
import {
  PublicPaymentLineSchema,
  PublicPaymentTotalsSchema,
} from "../payment/public-document-schema";
import { PublicTokenSchema } from "../payment/public-token";

/**
 * What the customer can do on the quote page (ADR 0124): answer an open version, or read how a
 * closed one ended. SUPERSEDED points to the newest sent version.
 */
export const PUBLIC_QUOTE_STATES = [
  "OPEN",
  "ACCEPTED",
  "CHANGES_REQUESTED",
  "DECLINED",
  "EXPIRED",
  "SUPERSEDED",
] as const;
export const PublicQuoteStateSchema = z.enum(PUBLIC_QUOTE_STATES);

export const PublicQuoteLineSchema = PublicPaymentLineSchema.extend({
  lineId: z.string().describe("The order line it was frozen from; a pick sends this id"),
  totalInclVatMinor: z.number().int().describe("The line's total incl. VAT, minor units"),
  alternativeGroupId: z
    .string()
    .nullable()
    .describe("The option group it belongs to; the customer picks one per open group"),
});

export const PublicQuoteGroupSchema = z.object({
  id: z.string(),
  name: z.string(),
  chosen: z.boolean().describe("Already chosen before the quote was sent: nothing to pick"),
  optionLineIds: z.array(z.string()).describe("Its options' lineId, in line order"),
});

/** The customer's quote page (`/quote/<token>`): a sent version as the customer received it. */
export const PublicQuoteSchema = z.object({
  brand: PublicBrandSchema,
  state: PublicQuoteStateSchema,
  orderReference: z.number().int(),
  orderTitle: z.string().nullable(),
  buyerReference: z.string().nullable(),
  contactName: z.string().nullable(),
  version: z.number().int(),
  validUntil: z.date(),
  timeZone: z.string().describe("The organization's zone for validUntil"),
  terms: z.string().nullable(),
  lines: z.array(PublicQuoteLineSchema),
  groups: z.array(PublicQuoteGroupSchema),
  totals: PublicPaymentTotalsSchema,
  acceptedByName: z.string().nullable(),
  answeredAt: z.date().nullable().describe("When the customer or staff answered; null if open"),
  customerMessage: z.string().nullable(),
  newerUrl: z
    .string()
    .nullable()
    .describe("SUPERSEDED: the page of the newest sent version, if there is one"),
});

const TokenShape = { token: PublicTokenSchema };

export const PublicQuoteInputSchema = z.object(TokenShape);

export const PublicQuoteAcceptInputSchema = z.object({
  ...TokenShape,
  name: z.string().trim().min(2).max(200).describe("The customer's full name"),
  acceptTerms: z.literal(true).describe("The customer accepts the quote's terms"),
  chosenLineIds: z
    .array(z.string().min(1))
    .max(20)
    .default([])
    .describe("One option lineId per open group"),
});

export const PublicQuoteRequestChangesInputSchema = z.object({
  ...TokenShape,
  message: z.string().trim().min(1).max(2000).describe("What the customer wants changed"),
});

export const PublicQuoteDeclineInputSchema = z.object({
  ...TokenShape,
  reason: z.string().trim().max(2000).optional().describe("Why, if the customer says"),
});

export type PublicQuoteState = z.infer<typeof PublicQuoteStateSchema>;
export type PublicQuoteDto = z.infer<typeof PublicQuoteSchema>;
export type PublicQuoteLine = z.infer<typeof PublicQuoteLineSchema>;
export type PublicQuoteGroup = z.infer<typeof PublicQuoteGroupSchema>;
export type PublicQuoteAcceptInput = z.input<typeof PublicQuoteAcceptInputSchema>;
export type PublicQuoteRequestChangesInput = z.infer<typeof PublicQuoteRequestChangesInputSchema>;
export type PublicQuoteDeclineInput = z.infer<typeof PublicQuoteDeclineInputSchema>;
