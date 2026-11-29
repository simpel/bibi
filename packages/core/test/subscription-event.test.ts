import { describe, expect, it } from "vitest";
import { subscriptionEventOf } from "../src/features/billing/subscription-event";

const snap = (
  subscriptionStatus: string | null,
  extra: { interval?: string; cancelAtPeriodEnd?: boolean } = {},
) => ({
  subscriptionStatus,
  interval: extra.interval ?? "month",
  cancelAtPeriodEnd: extra.cancelAtPeriodEnd ?? false,
});

describe("subscriptionEventOf", () => {
  it("is started for a first paying subscription and for a new one after a cancelled one", () => {
    expect(subscriptionEventOf({ before: null, after: snap("active") })?.event).toBe(
      "subscription.started",
    );
    expect(subscriptionEventOf({ before: snap("canceled"), after: snap("active") })?.event).toBe(
      "subscription.started",
    );
  });

  it("is past_due and cancelled on those transitions, cancelled only from a live one", () => {
    expect(subscriptionEventOf({ before: snap("active"), after: snap("past_due") })?.event).toBe(
      "subscription.past_due",
    );
    expect(subscriptionEventOf({ before: snap("past_due"), after: snap("canceled") })?.event).toBe(
      "subscription.cancelled",
    );
    expect(subscriptionEventOf({ before: null, after: snap("canceled") })).toBeNull();
  });

  it("is changed for an interval or a scheduled cancellation, and nothing for a renewal", () => {
    expect(
      subscriptionEventOf({ before: snap("active"), after: snap("active", { interval: "year" }) }),
    ).toEqual({ event: "subscription.changed", props: { change: "interval" } });
    expect(
      subscriptionEventOf({
        before: snap("active"),
        after: snap("active", { cancelAtPeriodEnd: true }),
      })?.props,
    ).toEqual({ change: "cancel_scheduled" });
    expect(subscriptionEventOf({ before: snap("active"), after: snap("active") })).toBeNull();
    expect(subscriptionEventOf({ before: snap("past_due"), after: snap("active") })).toBeNull();
  });
});
