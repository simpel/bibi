import { ok } from "../errors/result";
import { defineOperation } from "../operations/define-operation";
import { nowOf } from "../time/now";
import { ApprovalPurgeConsumedInputSchema, ApprovalPurgeConsumedOutputSchema } from "./schema";

/** Kept this long past expiry, so a web process whose clock runs behind still finds the row. */
const SKEW_GRACE_MS = 3_600_000;

/**
 * Deletes the organization's redeemed approval tokens that expired more than an hour ago (worker
 * job `approval.purgeConsumed`). An expired token already fails its own expiry check, so its row
 * no longer guards anything; the hour covers clock skew between processes. SYSTEM only; not
 * registered on any surface.
 */
export const purgeConsumedApprovals = defineOperation({
  name: "approval.purgeConsumed",
  kind: "command",
  description:
    "Delete redeemed assistant approval tokens that expired over an hour ago (worker only).",
  input: ApprovalPurgeConsumedInputSchema,
  output: ApprovalPurgeConsumedOutputSchema,
  permission: "assistant:write",
  systemOnly: true,
  approval: false,
  aiAllowed: false,
  handler: async ({ context }) => {
    const { count } = await context.db.consumedApprovalToken.deleteMany({
      where: { expiresAt: { lte: new Date(nowOf({ context }).getTime() - SKEW_GRACE_MS) } },
    });
    return ok({ value: { deleted: count } });
  },
});
