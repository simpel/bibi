import { z } from "zod";

/** The organization's brand on a public page (ADR 0124): absolute image URLs, never keys. */
export const PublicBrandSchema = z.object({
  organizationName: z.string(),
  logoUrl: z.string().nullable(),
  coverUrl: z.string().nullable(),
  accentColor: z.string().nullable(),
  contactEmail: z.string().nullable(),
  contactPhone: z.string().nullable(),
});

export type PublicBrand = z.infer<typeof PublicBrandSchema>;
