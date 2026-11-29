import { describe, expect, it } from "vitest";
import type { ListedSubscription } from "../src/features/billing/gateway";
import { subscriptionStats } from "../src/platform/billing/subscription-stats";

type SubInput = { status: string; seats?: number; started: string; ended?: string };

const sub = ({ status, seats = 0, started, ended }: SubInput): ListedSubscription => ({
  ...{ subscriptionId: `sub_${started}_${status}`, customerId: "cus_1", organizationId: null },
  ...{ status, interval: "MONTH", currentPeriodEnd: null, cancelAtPeriodEnd: false },
  ...{ seatQuantity: seats, customerEmail: null, startedAt: new Date(started) },
  endedAt: ended ? new Date(ended) : null,
});

describe("subscriptionStats", () => {
  const now = new Date("2026-11-29T12:00:00Z");
  const items = [
    sub({ status: "active", seats: 3, started: "2026-09-10T00:00:00Z" }),
    sub({ status: "past_due", seats: 1, started: "2026-11-02T00:00:00Z" }),
    sub({ status: "canceled", started: "2026-08-01T00:00:00Z", ended: "2026-10-15T00:00:00Z" }),
    sub({ status: "trialing", seats: 5, started: "2026-11-20T00:00:00Z" }),
  ];

  it("counts paying subscriptions and their extra seats now", () => {
    const stats = subscriptionStats({ items, now, months: 4 });
    expect(stats.paidSubscriptions).toBe(2);
    expect(stats.extraSeats).toBe(4);
  });

  it("counts paid subscriptions at the end of each month, leaving trials out", () => {
    const stats = subscriptionStats({ items, now, months: 4 });
    expect(stats.months).toEqual([
      { month: "2026-08", paidSubscriptions: 1 },
      { month: "2026-09", paidSubscriptions: 2 },
      { month: "2026-10", paidSubscriptions: 1 },
      { month: "2026-11", paidSubscriptions: 2 },
    ]);
  });
});
