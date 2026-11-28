import { z } from "zod";
import { SlugSchema } from "../dining-room/schema";

const LocaleTexts = z
  .object({
    sv: z.string().trim().max(2000).optional(),
    en: z.string().trim().max(2000).optional(),
  })
  .describe("Text per language: sv and en");

/**
 * The organization's public booking page (ADR 0119). Its logo, cover, accent colour and contact
 * details are the organization's brand (`organizationProfile`, ADR 0124).
 */
export const BookingPageSchema = z.object({
  slug: z.string().nullable().describe("The page's part of /book/<slug>/<room>; null = not set up"),
  intro: LocaleTexts,
  policy: LocaleTexts,
  embedOrigins: z.array(z.string()).describe("Https origins allowed to embed the page"),
  published: z.boolean().describe("Guests see the page only when published"),
  guestListIds: z
    .array(z.string())
    .describe("The organization's lists (vocabulary.get) whose values guests count when booking"),
});

export const BookingPageGetInputSchema = z.object({});

const Origin = z
  .string()
  .trim()
  .url()
  .refine((value) => {
    const url = new URL(value);
    return url.protocol === "https:" && url.origin === value.replace(/\/$/, "");
  }, "An https origin such as https://example.com, with no path");

export const BookingPageUpdateInputSchema = z
  .object({
    slug: SlugSchema.describe("Unique across Bibi"),
    intro: LocaleTexts,
    policy: LocaleTexts,
    embedOrigins: z.array(Origin).max(10),
    published: z.boolean(),
    guestListIds: z
      .array(z.string().min(1))
      .max(10)
      .refine((ids) => new Set(ids).size === ids.length, { message: "A list twice" })
      .describe("Lists guests count needs against, in this order, e.g. Allergens; [] = none"),
  })
  .partial()
  .describe("Omitted fields are unchanged");

export type BookingPageDto = z.infer<typeof BookingPageSchema>;
export type BookingPageUpdateInput = z.infer<typeof BookingPageUpdateInputSchema>;
