import { z } from "zod";

export const OrganizationActivityListInputSchema = z.object({
  from: z.coerce
    .date()
    .optional()
    .describe("Start of the activity window; default 7 days before `to`"),
  to: z.coerce.date().optional().describe("End of the activity window; default now"),
  organizationIds: z.array(z.string().min(1)).max(100).optional().describe("Default: newest first"),
  limit: z.number().int().min(1).max(100).default(50),
});

/** How much one organization used Bibi in the window (ADR 0126). Counts only, no content. */
export const OrganizationActivitySchema = z.object({
  organizationId: z.string(),
  name: z.string(),
  slug: z.string(),
  createdAt: z.date(),
  members: z.number().int(),
  lastSignInAt: z.date().nullable().describe("Latest session of any member, if still stored"),
  ordersCreated: z.number().int().describe("Orders created in the window"),
  changes: z.number().int().describe("Changes made by people or the assistant in the window"),
});
export type OrganizationActivityDto = z.infer<typeof OrganizationActivitySchema>;

export const OrganizationActivityListOutputSchema = z.object({
  from: z.date(),
  to: z.date(),
  items: z.array(OrganizationActivitySchema),
});
