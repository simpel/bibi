import { execute, purgeConsumedApprovals } from "@bibi/core";
import { getLogger } from "@bibi/logger";
import { forEachOrganization } from "../for-each-organization";
import type { JobDefinition } from "../job-definition";

/**
 * Deletes redeemed assistant approval tokens an hour past expiry (`approval.purgeConsumed`), per
 * organization as SYSTEM, nightly. Tokens live 10 minutes, so the rows only cost space.
 */
export const purgeConsumedApprovalsJob: JobDefinition = {
  name: "approval.purgeConsumed",
  cron: "45 3 * * *",
  handler: async ({ db, organizationIds }) => {
    let deleted = 0;
    const { succeeded, failed } = await forEachOrganization({
      db,
      organizationIds,
      run: async ({ context }) => {
        const result = await execute({ operation: purgeConsumedApprovals, input: {}, context });
        if (result.ok) deleted += result.value.deleted;
        return result;
      },
    });
    getLogger().info({ event: "approval.purgeConsumedRun", succeeded, failed, deleted });
  },
};
