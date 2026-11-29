"use server";

import type { ActionResult } from "@/lib/action-result";
import { platformOperations } from "@/server/platform-operations";
import { runPlatformOperation } from "@/server/run-platform-operation";
import { toActionResult } from "@/server/to-action-result";

export type SyncCounts = { updated: number; unchanged: number; unmatched: number; failed: number };

export type SyncSubscriptionsActionInput = { subscriptionId?: string };

/** Copies one subscription, or all of them, from Stripe onto the organizations' billing. */
export async function syncSubscriptionsAction({
  subscriptionId,
}: SyncSubscriptionsActionInput): Promise<ActionResult<SyncCounts>> {
  const operation = platformOperations().syncBillingSubscriptions;
  const input = { direction: "pull" as const, ...(subscriptionId ? { subscriptionId } : {}) };
  return toActionResult({ result: await runPlatformOperation({ operation, input }) });
}
