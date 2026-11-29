"use server";

import {
  hideSetupChecklist,
  markSetupStep,
  type SetupChecklistHideOutput,
  type SetupChecklistMarkInput,
  type SetupChecklistMarkOutput,
} from "@bibi/core";
import type { ActionResult } from "@/lib/action-result";
import { runOperation } from "@/server/run-operation";
import { toActionResult } from "@/server/to-action-result";

/** Ticks a setup step off by hand, or undoes it (spec: setup-checklist). */
export async function markSetupStepAction({
  step,
  mark,
}: SetupChecklistMarkInput): Promise<ActionResult<SetupChecklistMarkOutput>> {
  const result = await runOperation({ operation: markSetupStep, input: { step, mark } });
  return toActionResult({ result });
}

/** Hides or shows the setup checklist for the caller (spec: setup-checklist). */
export async function setSetupChecklistHiddenAction({
  hidden,
}: {
  hidden: boolean;
}): Promise<ActionResult<SetupChecklistHideOutput>> {
  const result = await runOperation({ operation: hideSetupChecklist, input: { hidden } });
  return toActionResult({ result });
}
