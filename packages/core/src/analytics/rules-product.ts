import { constant, type EventRule, fieldOf } from "./props";

const staff = constant({ props: { channel: "staff" } });
const guest = constant({ props: { channel: "guest" } });

/** The SaaS funnel and usage: setup, members, billing, orders, quotes, run sheets, the assistant. */
export const PRODUCT_RULES: Record<string, EventRule> = {
  "organizationProfile.setSetupStatus": {
    event: "setup.finished",
    when: ({ input }) => fieldOf({ value: input, key: "setupStatus" }) !== "PENDING",
    props: ({ input }) => ({
      outcome:
        fieldOf({ value: input, key: "setupStatus" }) === "SKIPPED" ? "skipped" : "completed",
    }),
  },
  "member.invite": { event: "member.invited" },
  "billing.startCheckout": { event: "billing.checkout.started" },
  "billing.openPortal": { event: "billing.portal.opened" },
  "billing.approveSeat": { event: "seat.approved" },
  "billing.rejectSeat": { event: "seat.rejected" },
  "order.create": { event: "order.created", props: constant({ props: { source: "direct" } }) },
  "order.createFromTemplate": {
    event: "order.created",
    props: constant({ props: { source: "template" } }),
  },
  "orderDraft.fromMessage": { event: "order.draft.created" },
  "line.create": { event: "line.added" },
  "order.changeStatus": { event: "order.status.changed" },
  "boardPhase.moveStatus": { event: "order.status.changed" },
  "quote.send": { event: "quote.sent" },
  "quote.accept": { event: "quote.accepted", props: staff },
  "quote.publicAccept": { event: "quote.accepted", props: guest },
  "quote.decline": { event: "quote.declined", props: staff },
  "quote.publicDecline": { event: "quote.declined", props: guest },
  "runSheet.generate": { event: "runsheet.generated" },
  "runSheet.publish": { event: "runsheet.sent" },
  "order.export": { event: "order.exported" },
  "runSheet.export": {
    event: "runsheet.exported",
    props: ({ input }) => {
      const format = fieldOf({ value: input, key: "format" });
      return { kind: format === "csv" || format === "pdf" ? format : "json" };
    },
  },
  "requirement.create": { event: "requirement.added" },
  "vocabulary.importTemplate": { event: "list.imported" },
  "apiKey.create": { event: "apikey.created" },
  "conversation.create": { event: "assistant.chat.started" },
};
