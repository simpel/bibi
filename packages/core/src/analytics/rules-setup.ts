import type { AnalyticsProps } from "@bibi/analytics";
import { constant, type EventRule, fieldOf } from "./props";

/** `{ kind, template }` for an imported starter template; the key is a fixed enum in the input. */
const imported =
  ({ kind }: { kind: string }) =>
  ({ input }: { input: unknown }): AnalyticsProps => {
    const template = fieldOf({ value: input, key: "template" });
    return typeof template === "string" ? { kind, template } : { kind };
  };

/** Activation: the first records and configuration a venue needs before it books for real. */
export const SETUP_RULES: Record<string, EventRule> = {
  "setupChecklist.markStep": {
    event: "setup.step.marked",
    props: ({ input }): AnalyticsProps => {
      const step = fieldOf({ value: input, key: "step" });
      const outcome = fieldOf({ value: input, key: "mark" }) === "SKIPPED" ? "skipped" : "done";
      return typeof step === "string" ? { step, outcome } : { outcome };
    },
  },
  "venue.create": { event: "venue.created" },
  "item.create": { event: "item.created" },
  "customer.create": { event: "customer.created" },
  "orderTemplate.create": { event: "template.created" },
  "pipelineSetup.activate": { event: "pipeline.activated" },
  "board.create": { event: "board.created" },
  "configuration.importTemplate": {
    event: "config.imported",
    props: imported({ kind: "configuration" }),
  },
  "orderStatus.importTemplate": { event: "config.imported", props: imported({ kind: "statuses" }) },
  "statusGrid.importTemplate": { event: "config.imported", props: imported({ kind: "grid" }) },
  "floorElementKind.importTemplate": {
    event: "config.imported",
    props: imported({ kind: "floor" }),
  },
  "skill.create": { event: "skill.created" },
  "skill.publish": { event: "skill.published" },
  "inboundEndpoint.provision": { event: "inbox.connected" },
  "member.remove": { event: "member.removed" },
  "paymentAccount.startOnboarding": { event: "payout.onboarding.started" },
};

/** Collaboration and follow-through on orders: quotes revised, tasks, comments, the inbox. */
export const WORK_RULES: Record<string, EventRule> = {
  "quote.create": { event: "quote.created" },
  "quote.revise": { event: "quote.revised" },
  "quote.publicRequestChanges": {
    event: "quote.changes.requested",
    props: constant({ props: { channel: "guest" } }),
  },
  "runSheet.fulfill": { event: "runsheet.fulfilled" },
  "task.create": { event: "task.created" },
  "comment.create": { event: "comment.added" },
  "inboundMessage.receive": { event: "inbox.message.received" },
  "inboundMessage.attachToOrder": { event: "inbox.message.attached" },
};
