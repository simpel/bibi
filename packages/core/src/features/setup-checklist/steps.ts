import type { Feature } from "../../permissions/features";
import type { SetupGroup, SetupStepKey } from "./schema";

/**
 * One step's fixed facts: its group, the feature whose `write` acts on it (null for the caller's
 * own steps, which everyone gets) and about how many minutes it takes.
 */
export type SetupStepSpec = {
  key: SetupStepKey;
  group: SetupGroup;
  feature: Feature | null;
  minutes: number;
};

/** The steps in display order (spec: setup-checklist). */
export const SETUP_STEPS: readonly SetupStepSpec[] = [
  { key: "brand", group: "VENUE", feature: "configuration", minutes: 3 },
  { key: "rooms", group: "VENUE", feature: "item", minutes: 10 },
  { key: "prices", group: "VENUE", feature: "item", minutes: 10 },
  { key: "statuses", group: "VENUE", feature: "pipeline", minutes: 5 },
  { key: "sittings", group: "TABLES", feature: "diningSetup", minutes: 10 },
  { key: "bookingPage", group: "TABLES", feature: "diningSetup", minutes: 5 },
  { key: "invite", group: "TEAM", feature: "member", minutes: 2 },
  { key: "accounting", group: "MONEY", feature: "integration", minutes: 5 },
  { key: "payments", group: "MONEY", feature: "integration", minutes: 10 },
  { key: "plan", group: "MONEY", feature: "billing", minutes: 3 },
  { key: "lists", group: "FIRST_USE", feature: "configuration", minutes: 5 },
  { key: "firstOrder", group: "FIRST_USE", feature: "order", minutes: 3 },
  { key: "runSheet", group: "FIRST_USE", feature: "runSheet", minutes: 2 },
  { key: "examples", group: "FIRST_USE", feature: "customer", minutes: 1 },
  { key: "workingHours", group: "PERSONAL", feature: null, minutes: 2 },
  { key: "assistant", group: "PERSONAL", feature: null, minutes: 2 },
];

/** The step's spec, or null for a key the table does not list (the steps test keeps them equal). */
export function stepSpec({ key }: { key: SetupStepKey }): SetupStepSpec | null {
  return SETUP_STEPS.find((step) => step.key === key) ?? null;
}
