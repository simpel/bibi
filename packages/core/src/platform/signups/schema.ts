import { z } from "zod";
import { BillingOrganizationSchema } from "../billing/schema";

export const SignupListInputSchema = z.object({
  from: z.coerce
    .date()
    .optional()
    .describe("Users created at or after this instant; default 24 hours before `to`"),
  to: z.coerce.date().optional().describe("Users created before this instant; default now"),
  limit: z.number().int().min(1).max(500).default(200),
});
export type SignupListInput = z.infer<typeof SignupListInputSchema>;

/** One organization a new user belongs to, with its billing state. */
export const SignupOrganizationSchema = BillingOrganizationSchema.extend({
  role: z.string().describe("The user's organization role"),
});

/** A user account created in the range (ADR 0126). */
export const SignupSchema = z.object({
  userId: z.string(),
  name: z.string(),
  email: z.string(),
  emailVerified: z.boolean(),
  createdAt: z.date(),
  organizations: z.array(SignupOrganizationSchema),
});
export type SignupDto = z.infer<typeof SignupSchema>;

export const SignupListOutputSchema = z.object({
  from: z.date(),
  to: z.date(),
  total: z.number().int().describe("All signups in the range, also those past `limit`"),
  newOrganizations: z.number().int().describe("Organizations created in the range"),
  items: z.array(SignupSchema).describe("Newest first"),
});
