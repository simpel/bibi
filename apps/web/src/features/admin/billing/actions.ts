"use server";

import type { BillingOrganizationDto, BillingOrganizationUpdateInput } from "@bibi/core";
import type { ActionResult } from "@/lib/action-result";
import { platformOperations } from "@/server/platform-operations";
import { runPlatformOperation } from "@/server/run-platform-operation";
import { toActionResult } from "@/server/to-action-result";

export type UpdateBillingOrganizationActionInput = { input: BillingOrganizationUpdateInput };

/** Exempts an organization or moves its trial end (ADR 0095 §4). */
export async function updateBillingOrganizationAction({
  input,
}: UpdateBillingOrganizationActionInput): Promise<ActionResult<BillingOrganizationDto>> {
  const operation = platformOperations().updateBillingOrganization;
  return toActionResult({ result: await runPlatformOperation({ operation, input }) });
}
