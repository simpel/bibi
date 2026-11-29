import { getSetupChecklist } from "../../features/setup-checklist/operations";
import type { ExecuteContext } from "../../operations/context";
import { execute } from "../../operations/execute";
import type { DemoOrg } from "./types";

export type CheckDemoSetupChecklistInput = {
  context: ExecuteContext;
  org: DemoOrg;
  skipPipeline: boolean;
};

/**
 * Spec: setup-checklist. The checklist reads, and a demo organization with its own orders has
 * `firstOrder` done from its data. Returns failure messages.
 */
export async function checkDemoSetupChecklist({
  context,
  org,
  skipPipeline,
}: CheckDemoSetupChecklistInput): Promise<string[]> {
  const result = await execute({ operation: getSetupChecklist, input: {}, context });
  if (!result.ok) return [`${org.slug}: could not read the setup checklist`];
  if (skipPipeline || org.orders.length === 0) return [];
  const first = result.value.steps.find((step) => step.key === "firstOrder");
  return first?.detected ? [] : [`${org.slug}: setup checklist misses the first order`];
}
