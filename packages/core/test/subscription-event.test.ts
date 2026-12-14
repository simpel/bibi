import { describe, expect, it } from "vitest";
import { subscriptionEventOf } from "../src/features/billing/subscription-event";

type SnapInput = { status: string | null; interval?: string; cancelAtPeriodEnd?: boolean };

const snap = ({ status, interval = "month", cancelAtPeriodEnd = false }: SnapInput) => ({
  subscriptionStatus: status,
  interval,
  cancelAtPeriodEnd,
});

describe("subscriptionEventOf", () => {
  it("is started for a first paying subscription and for a new one after a cancelled one", () => {
    expect(subscriptionEventOf({ before: null, after: snap({ status: "active" }) })?.event).toBe(
      "subscription.started",
    );
    expect(
      subscriptionEventOf({
        before: snap({ status: "canceled" }),
        after: snap({ status: "active" }),
      })?.event,
    ).toBe("subscription.started");
  });

  it("is past_due and cancelled on those transitions, cancelled only from a live one", () => {
    expect(
      subscriptionEventOf({
        before: snap({ status: "active" }),
        after: snap({ status: "past_due" }),
      })?.event,
    ).toBe("subscription.past_due");
    expect(
      subscriptionEventOf({
        before: snap({ status: "past_due" }),
        after: snap({ status: "canceled" }),
      })?.event,
    ).toBe("subscription.cancelled");
    expect(subscriptionEventOf({ before: null, after: snap({ status: "canceled" }) })).toBeNull();
  });

  it("is changed for an interval or a scheduled cancellation, and nothing for a renewal", () => {
    expect(
      subscriptionEventOf({
        before: snap({ status: "active" }),
        after: snap({ status: "active", interval: "year" }),
      }),
    ).toEqual({ event: "subscription.changed", props: { change: "interval" } });
    expect(
      subscriptionEventOf({
        before: snap({ status: "active" }),
        after: snap({ status: "active", cancelAtPeriodEnd: true }),
      })?.props,
    ).toEqual({ change: "cancel_scheduled" });
    expect(
      subscriptionEventOf({
        before: snap({ status: "active" }),
        after: snap({ status: "active" }),
      }),
    ).toBeNull();
    expect(
      subscriptionEventOf({
        before: snap({ status: "past_due" }),
        after: snap({ status: "active" }),
      }),
    ).toBeNull();
  });
});
