"use server";

import type { BillingConfigDto, BillingConfigUpdateInput } from "@bibi/core";
import type { ActionResult } from "@/lib/action-result";
import { platformOperations } from "@/server/platform-operations";
import { runPlatformOperation } from "@/server/run-platform-operation";
import { toActionResult } from "@/server/to-action-result";

export type UpdateBillingConfigActionInput = { input: BillingConfigUpdateInput };

/** Stores the Stripe key and sets Bibi up in that account (ADR 0095 §1–2). Superadmins only. */
export async function updateBillingConfigAction({
  input,
}: UpdateBillingConfigActionInput): Promise<ActionResult<BillingConfigDto>> {
  const operation = platformOperations().updateBillingConfig;
  return toActionResult({ result: await runPlatformOperation({ operation, input }) });
}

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

export type ProductSyncResult = { updated: number; missing: string[] };

/** Takes each product's current price from Stripe, the source of truth. */
export async function syncProductsAction(): Promise<ActionResult<ProductSyncResult>> {
  const operation = platformOperations().syncBillingProducts;
  return toActionResult({ result: await runPlatformOperation({ operation, input: {} }) });
}
