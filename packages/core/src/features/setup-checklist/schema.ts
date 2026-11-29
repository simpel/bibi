import { z } from "zod";

/** The checklist's groups, in the order they show (spec: setup-checklist). */
export const SETUP_GROUPS = ["VENUE", "TABLES", "TEAM", "MONEY", "FIRST_USE", "PERSONAL"] as const;
export const SetupGroupSchema = z.enum(SETUP_GROUPS);
export type SetupGroup = z.infer<typeof SetupGroupSchema>;

/** Every step, in the order it shows within its group (spec: setup-checklist). */
export const SETUP_STEP_KEYS = [
  "brand",
  "rooms",
  "prices",
  "statuses",
  "sittings",
  "bookingPage",
  "invite",
  "accounting",
  "payments",
  "plan",
  "lists",
  "firstOrder",
  "runSheet",
  "examples",
  "workingHours",
  "assistant",
] as const;
export const SetupStepKeySchema = z.enum(SETUP_STEP_KEYS);
export type SetupStepKey = z.infer<typeof SetupStepKeySchema>;

/** A mark a member sets by hand on a step. */
export const SetupStepMarkSchema = z.enum(["DONE", "SKIPPED"]);
export type SetupStepMark = z.infer<typeof SetupStepMarkSchema>;

export const SetupStepSchema = z.object({
  key: SetupStepKeySchema,
  group: SetupGroupSchema,
  personal: z
    .boolean()
    .describe("The caller's own step; the others are shared by the organization"),
  detected: z.boolean().describe("The organization's data shows the step as done"),
  mark: SetupStepMarkSchema.nullable().describe("Ticked off by hand; null when not"),
  done: z.boolean().describe("detected, or marked DONE or SKIPPED"),
  minutes: z.number().int().describe("About how long the step takes"),
  subjectId: z
    .string()
    .nullable()
    .describe("The record the step is about: the example customer for `examples`; else null"),
});
export type SetupStep = z.infer<typeof SetupStepSchema>;

export const SetupChecklistInputSchema = z.object({});
export type SetupChecklistInput = z.infer<typeof SetupChecklistInputSchema>;

export const SetupChecklistSchema = z.object({
  steps: z.array(SetupStepSchema),
  total: z.number().int(),
  completed: z.number().int().describe("Steps that are done"),
  complete: z.boolean().describe("Every step is done"),
  hidden: z.boolean().describe("The caller hid the checklist"),
});
export type SetupChecklist = z.infer<typeof SetupChecklistSchema>;

export const SetupChecklistMarkInputSchema = z.object({
  step: SetupStepKeySchema,
  mark: SetupStepMarkSchema.nullable().describe("DONE or SKIPPED to tick it off, null to undo"),
});
export type SetupChecklistMarkInput = z.infer<typeof SetupChecklistMarkInputSchema>;

export const SetupChecklistMarkOutputSchema = z.object({
  step: SetupStepKeySchema,
  mark: SetupStepMarkSchema.nullable(),
});
export type SetupChecklistMarkOutput = z.infer<typeof SetupChecklistMarkOutputSchema>;

export const SetupChecklistHideInputSchema = z.object({
  hidden: z.boolean().describe("true hides the checklist for the caller, false shows it again"),
});
export type SetupChecklistHideInput = z.infer<typeof SetupChecklistHideInputSchema>;

export const SetupChecklistHideOutputSchema = z.object({ hidden: z.boolean() });
export type SetupChecklistHideOutput = z.infer<typeof SetupChecklistHideOutputSchema>;
