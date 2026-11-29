import {
  getSetupChecklist,
  hideSetupChecklist,
  markSetupStep,
  type SetupChecklist,
  type SetupChecklistHideOutput,
  SetupChecklistHideOutputSchema,
  type SetupChecklistMarkOutput,
  SetupChecklistMarkOutputSchema,
  type SetupStep,
  SetupStepSchema,
} from "@bibi/core";
import { builder } from "../../schema/builder";
import { fieldFromOperation, mutationFromOperation } from "../../schema/from-operation";
import { objectFromSchema } from "../../schema/object-from-schema";

const StepRef = objectFromSchema<SetupStep>({
  name: "SetupStep",
  schema: SetupStepSchema,
  description: "One step of the setup checklist (spec: setup-checklist).",
});

const ChecklistRef = builder.objectRef<SetupChecklist>("SetupChecklist").implement({
  description: "What is left to set up in the organization, for the caller.",
  fields: (t) => ({
    steps: t.field({ type: [StepRef], resolve: (checklist) => checklist.steps }),
    total: t.exposeInt("total"),
    completed: t.exposeInt("completed"),
    complete: t.exposeBoolean("complete"),
    hidden: t.exposeBoolean("hidden"),
  }),
});

fieldFromOperation({ operation: getSetupChecklist, type: ChecklistRef, name: "setupChecklist" });

const MarkRef = objectFromSchema<SetupChecklistMarkOutput>({
  name: "SetupChecklistMarkResult",
  schema: SetupChecklistMarkOutputSchema,
  description: "The step ticked off by hand, or undone.",
});

mutationFromOperation({ operation: markSetupStep, type: MarkRef });

const HideRef = objectFromSchema<SetupChecklistHideOutput>({
  name: "SetupChecklistHideResult",
  schema: SetupChecklistHideOutputSchema,
  description: "Whether the checklist is hidden for the caller.",
});

mutationFromOperation({ operation: hideSetupChecklist, type: HideRef });
