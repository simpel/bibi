import type { AnalyticsProps } from "@bibi/analytics";
import { type EventRule, fieldOf } from "./props";

const providerOf = ({ output }: { output: unknown }): AnalyticsProps => {
  const provider = fieldOf({ value: output, key: "provider" });
  return typeof provider === "string" ? { provider } : {};
};

/** A signal that settled a payment (a new success), not a refund and not a repeat. */
const settled = ({ input, output }: { input: unknown; output: unknown }) => {
  const kind = fieldOf({ value: input, key: "kind" });
  const isRefund = typeof kind === "string" && kind.startsWith("refund.");
  return (
    !isRefund &&
    fieldOf({ value: output, key: "changed" }) === true &&
    fieldOf({ value: output, key: "status" }) === "SUCCEEDED"
  );
};

/** Payment links, payments, invoices, refunds and connected providers. */
export const MONEY_RULES: Record<string, EventRule> = {
  "deposit.request": { event: "payment.link.sent" },
  "payment.create": { event: "payment.link.sent" },
  "payment.startAttempt": { event: "payment.started" },
  "payment.applySignal": { event: "payment.completed", when: settled },
  "payment.refund": { event: "payment.refunded" },
  "invoice.send": { event: "invoice.sent" },
  "invoice.applySignal": {
    event: "invoice.paid",
    when: ({ output }) =>
      fieldOf({ value: output, key: "changed" }) === true &&
      fieldOf({ value: output, key: "status" }) === "SUCCEEDED",
  },
  "integration.completeConnect": { event: "provider.connected", props: providerOf },
  "payment.recordManual": { event: "payment.manual.recorded" },
  "invoice.create": { event: "invoice.created" },
  "invoice.credit": { event: "invoice.credited" },
  "invoice.void": { event: "invoice.voided" },
  "integration.disconnect": {
    event: "provider.disconnected",
    props: ({ input }) => providerOf({ output: input }),
  },
  "integration.connect": {
    event: "provider.connected",
    when: ({ output }) => fieldOf({ value: output, key: "status" }) === "CONNECTED",
    props: providerOf,
  },
};
