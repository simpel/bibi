import { z } from "zod";

export const ApprovalPurgeConsumedInputSchema = z.object({});

export const ApprovalPurgeConsumedOutputSchema = z.object({
  deleted: z.number().int().describe("Redeemed approval tokens deleted because they had expired"),
});

export type ApprovalPurgeConsumedOutput = z.infer<typeof ApprovalPurgeConsumedOutputSchema>;
