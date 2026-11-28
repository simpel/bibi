import { execute, expireOverdueQuotes, remindQuotes } from "@bibi/core";
import { getLogger } from "@bibi/logger";
import { forEachOrganization } from "../for-each-organization";
import type { JobDefinition } from "../job-definition";

/** Mails the contact a reminder two days before a sent quote runs out (ADR 0124), hourly, as SYSTEM. */
export const remindQuotesJob: JobDefinition = {
  name: "quote.sendReminders",
  cron: "15 * * * *",
  handler: async ({ db, organizationIds }) => {
    let reminded = 0;
    const { succeeded, failed } = await forEachOrganization({
      db,
      organizationIds,
      run: async ({ context }) => {
        const result = await execute({ operation: remindQuotes, input: {}, context });
        if (result.ok) reminded += result.value.ids.length;
        return result;
      },
    });
    getLogger().info({ event: "quote.sendRemindersRun", succeeded, failed, reminded });
  },
};

/** Expires sent quotes past their valid-until date (ADR 0124), hourly, as SYSTEM. */
export const expireOverdueQuotesJob: JobDefinition = {
  name: "quote.expireOverdue",
  cron: "20 * * * *",
  handler: async ({ db, organizationIds }) => {
    let expired = 0;
    const { succeeded, failed } = await forEachOrganization({
      db,
      organizationIds,
      run: async ({ context }) => {
        const result = await execute({ operation: expireOverdueQuotes, input: {}, context });
        if (result.ok) expired += result.value.ids.length;
        return result;
      },
    });
    getLogger().info({ event: "quote.expireOverdueRun", succeeded, failed, expired });
  },
};
