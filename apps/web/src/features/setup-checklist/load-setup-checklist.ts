import { getSetupChecklist, type SetupChecklist } from "@bibi/core";
import { cache } from "react";
import { runOperation } from "@/server/run-operation";

/**
 * The setup checklist for the shell (spec: setup-checklist): read once per request, for the top
 * bar's ring and the user menu. A failed read shows nothing rather than breaking the shell.
 */
export const loadSetupChecklist = cache(async (): Promise<SetupChecklist | null> => {
  const result = await runOperation({ operation: getSetupChecklist, input: {} }).catch(() => null);
  return result?.ok ? result.value : null;
});
