import { AppError } from "../../errors/app-error";
import { err, ok } from "../../errors/result";
import { defineOperation } from "../../operations/define-operation";
import { hasPermission } from "../../operations/permission";
import type { OperationContext } from "../../operations/types";
import { requireUser } from "../../shared/require-user";
import { detectSteps } from "./detect";
import { HIDDEN_STEP, loadMarks, writeMark } from "./marks";
import {
  SetupChecklistHideInputSchema,
  SetupChecklistHideOutputSchema,
  SetupChecklistInputSchema,
  SetupChecklistMarkInputSchema,
  SetupChecklistMarkOutputSchema,
  SetupChecklistSchema,
  type SetupStep,
} from "./schema";
import { SETUP_STEPS, type SetupStepSpec, stepSpec } from "./steps";

/** Whether the caller acts on the step: its feature's `write`, or their own step with a user. */
function actsOn({ context, spec }: { context: OperationContext; spec: SetupStepSpec }) {
  if (!spec.feature) return Boolean(context.actor.userId);
  return hasPermission({ permissions: context.permissions, permission: `${spec.feature}:write` });
}

/**
 * The setup checklist (spec: setup-checklist): what is left to set up after the welcome flow,
 * derived from the organization's data, with marks set by hand. A view read model (ADR 0071): it
 * names steps of several features and says only whether each is done; a step shows only to
 * callers with its feature's `write`.
 */
export const getSetupChecklist = defineOperation({
  name: "setupChecklist.get",
  kind: "query",
  description:
    "What is left to set up in the organization, as a checklist in groups VENUE (brand: logo and " +
    "legal name; rooms: a bookable item with a layout; prices: 3 priced items; statuses: look over " +
    "the order statuses, ticked by hand only), TABLES (only with a dining room: sittings, " +
    "bookingPage published), TEAM (invite: a second member or a pending invitation), MONEY " +
    "(accounting: Fortnox or Visma connected; payments: card or Swish connected; plan: Bibi's own " +
    "subscription, only when billing is set up), FIRST_USE (lists: one of the organization's own " +
    "lists; firstOrder: an order that is not an example; runSheet: one published; examples: the " +
    "welcome flow's example customer archived) and PERSONAL (the caller's own: workingHours, " +
    "assistant: one chat). A step shows only to callers with its feature's write. `done` is true " +
    "when the data shows it (`detected`) or someone marked it DONE or SKIPPED. `hidden` is the " +
    "caller's own choice to hide the checklist.",
  input: SetupChecklistInputSchema,
  output: SetupChecklistSchema,
  permission: "self:read",
  handler: async ({ context }) => {
    const userId = context.actor.userId ?? null;
    const [facts, marks] = await Promise.all([
      detectSteps({ context }),
      loadMarks({ context, userId }),
    ]);
    const steps: SetupStep[] = SETUP_STEPS.flatMap((spec) => {
      const fact = facts.get(spec.key);
      if (!fact || !actsOn({ context, spec })) return [];
      const personal = spec.feature === null;
      const mark = (personal ? marks.own : marks.shared).get(spec.key) ?? null;
      const done = fact.detected || mark !== null;
      const { key, group, minutes } = spec;
      return [
        {
          key,
          group,
          personal,
          minutes,
          mark,
          done,
          detected: fact.detected,
          subjectId: fact.subjectId,
        },
      ];
    });
    const completed = steps.filter((step) => step.done).length;
    return ok({
      value: {
        steps,
        total: steps.length,
        completed,
        complete: completed === steps.length,
        hidden: marks.hidden,
      },
    });
  },
});

const forbidden = ({ message }: { message: string }) =>
  err({ error: new AppError({ code: "FORBIDDEN", message }) });

/**
 * Ticks a step off by hand, or undoes it (spec: setup-checklist). An organization step needs its
 * feature's `write` and counts for everyone; a personal step is the caller's own.
 */
export const markSetupStep = defineOperation({
  name: "setupChecklist.markStep",
  kind: "command",
  description:
    "Tick one setup checklist step off by hand (DONE, or SKIPPED when it does not apply to the " +
    "venue), or undo the mark (null). An organization step needs its feature's write and counts " +
    "for everyone in the organization; a PERSONAL step (workingHours, assistant) is the caller's " +
    "own. A step its data already shows as done stays done without a mark.",
  input: SetupChecklistMarkInputSchema,
  output: SetupChecklistMarkOutputSchema,
  permission: "self:write",
  handler: async ({ input: { step, mark }, context }) => {
    const spec = stepSpec({ key: step });
    if (!spec) return forbidden({ message: `Unknown step ${step}` });
    const user = spec.feature ? null : requireUser({ context });
    if (user && !user.ok) return user;
    if (!actsOn({ context, spec }))
      return forbidden({ message: `Marking ${step} needs ${spec.feature}:write` });
    const userId = user?.value ?? null;
    await writeMark({ context, userId, step, mark });
    return ok({ value: { step, mark } });
  },
});

/** Hides or shows the setup checklist for the caller alone (spec: setup-checklist). */
export const hideSetupChecklist = defineOperation({
  name: "setupChecklist.setHidden",
  kind: "command",
  description:
    "Hide the setup checklist for the caller alone (hidden true), or show it again (false). " +
    "Nothing else changes: colleagues still see it, and steps keep their state.",
  input: SetupChecklistHideInputSchema,
  output: SetupChecklistHideOutputSchema,
  permission: "self:write",
  handler: async ({ input: { hidden }, context }) => {
    const user = requireUser({ context });
    if (!user.ok) return user;
    const mark = hidden ? "HIDDEN" : null;
    await writeMark({ context, userId: user.value, step: HIDDEN_STEP, mark });
    return ok({ value: { hidden } });
  },
});

export const setupChecklistOperations = [getSetupChecklist, markSetupStep, hideSetupChecklist];
