import type { SetupStep, SetupStepKey } from "@bibi/core";
import { ROUTES } from "@/lib/routes";

/** Where each step is done, below `/:org` (spec: setup-checklist). */
const STEP_PATHS: Record<SetupStepKey, string> = {
  brand: ROUTES.adminBrand,
  rooms: ROUTES.items,
  prices: ROUTES.items,
  statuses: ROUTES.adminPipeline,
  sittings: ROUTES.adminTableBooking,
  bookingPage: ROUTES.adminTableBooking,
  invite: ROUTES.adminMembers,
  accounting: ROUTES.adminIntegrations,
  payments: ROUTES.adminIntegrations,
  plan: ROUTES.adminBilling,
  lists: ROUTES.adminLists,
  firstOrder: ROUTES.orderNew,
  runSheet: ROUTES.runSheets,
  examples: ROUTES.customers,
  workingHours: ROUTES.profile,
  assistant: ROUTES.assistant,
};

/** The page that does the step; the example customer's own page for `examples`. */
export function stepHref({ step }: { step: Pick<SetupStep, "key" | "subjectId"> }): string {
  const path = STEP_PATHS[step.key];
  return step.key === "examples" && step.subjectId
    ? `${path}/${encodeURIComponent(step.subjectId)}`
    : path;
}
