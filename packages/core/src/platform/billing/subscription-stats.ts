import type { ListedSubscription } from "../../features/billing/gateway";

/** Statuses where the customer pays now; a trial or an unfinished checkout does not. */
const PAYING = new Set(["active", "past_due"]);
/** Statuses of a subscription that never paid: left out of the history too. */
const NEVER_PAID = new Set(["trialing", "incomplete", "incomplete_expired"]);

export type SubscriptionMonth = { month: string; paidSubscriptions: number };

export type SubscriptionStats = {
  paidSubscriptions: number;
  /** Extra seats on paying subscriptions: what is billed for them each month. */
  extraSeats: number;
  months: SubscriptionMonth[];
};

type StatsInput = { items: ListedSubscription[]; now: Date; months?: number };

/** `YYYY-MM` of an instant in UTC: the platform has no organization, hence no time zone. */
const monthKey = ({ at }: { at: Date }) => at.toISOString().slice(0, 7);

/** The end of each of the last `count` UTC months, the current month ending now. */
function monthEnds({ now, count }: { now: Date; count: number }): Date[] {
  return Array.from({ length: count }, (_, index) => {
    const back = count - 1 - index;
    if (back === 0) return now;
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - back + 1, 1) - 1);
  });
}

const paidAt = ({ sub, at }: { sub: ListedSubscription; at: Date }) =>
  !NEVER_PAID.has(sub.status) &&
  sub.startedAt !== null &&
  sub.startedAt <= at &&
  (sub.endedAt === null || sub.endedAt > at);

/**
 * Paying subscriptions and their extra seats now, and how many subscriptions were paid at the end
 * of each of the last months. The history counts a subscription from its start to its end, so a
 * trial that later converted counts from the trial's start.
 */
export function subscriptionStats({ items, now, months = 12 }: StatsInput): SubscriptionStats {
  const paying = items.filter((sub) => PAYING.has(sub.status));
  return {
    paidSubscriptions: paying.length,
    extraSeats: paying.reduce((sum, sub) => sum + sub.seatQuantity, 0),
    months: monthEnds({ now, count: months }).map((at) => ({
      month: monthKey({ at }),
      paidSubscriptions: items.filter((sub) => paidAt({ sub, at })).length,
    })),
  };
}
