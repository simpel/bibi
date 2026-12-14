import type { AnalyticsProps } from "@bibi/analytics";
import { isTerminalStatus } from "./subscription-status";

export type SubscriptionSnapshot = {
  subscriptionStatus: string | null;
  interval: string | null;
  cancelAtPeriodEnd: boolean | null;
};

export type SubscriptionEvent = { event: string; props?: AnalyticsProps };

/** Statuses of a subscription that pays or is about to (a renewal of the period is no event). */
const PAYING = new Set(["active", "trialing"]);
const LIVE = new Set(["active", "trialing", "past_due"]);

export type SubscriptionEventInput = {
  before: SubscriptionSnapshot | null;
  after: SubscriptionSnapshot;
};

/** The funnel event a Stripe snapshot change is, or `null` when it is only a renewal or noise. */
export function subscriptionEventOf({
  before,
  after,
}: SubscriptionEventInput): SubscriptionEvent | null {
  const was = before?.subscriptionStatus ?? null;
  const now = after.subscriptionStatus;
  if (was !== now) {
    if (now === "past_due") return { event: "subscription.past_due" };
    if (isTerminalStatus({ status: now })) {
      return was && LIVE.has(was) ? { event: "subscription.cancelled" } : null;
    }
    return now && PAYING.has(now) && !(was && LIVE.has(was))
      ? { event: "subscription.started" }
      : null;
  }
  if (before && before.interval !== after.interval) {
    return { event: "subscription.changed", props: { change: "interval" } };
  }
  if (before && Boolean(before.cancelAtPeriodEnd) !== Boolean(after.cancelAtPeriodEnd)) {
    const change = after.cancelAtPeriodEnd ? "cancel_scheduled" : "cancel_undone";
    return { event: "subscription.changed", props: { change } };
  }
  return null;
}
