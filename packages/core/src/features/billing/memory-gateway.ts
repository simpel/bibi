import { createId } from "@paralleldrive/cuid2";
import { AppError } from "../../errors/app-error";
import { err, ok } from "../../errors/result";
import type {
  BillingGateway,
  BillingSubscription,
  CreateBillingCheckoutInput,
  ListedSubscription,
  PlanPrices,
} from "./gateway";
import { BILLING_PLAN } from "./plan";

const price = ({ amountMinor, interval }: { amountMinor: number; interval: "MONTH" | "YEAR" }) => ({
  amountMinor,
  currency: BILLING_PLAN.currency,
  interval,
});

export type MemoryBillingGateway = BillingGateway & {
  checkouts: CreateBillingCheckoutInput[];
  seats: { subscriptionId: string; quantity: number }[];
  /** What Stripe would hold; tests put a subscription here to mimic a finished checkout. */
  subscriptions: Map<
    string,
    BillingSubscription & Partial<Pick<ListedSubscription, "startedAt" | "endedAt">>
  >;
  configured: boolean;
  /** What Stripe's prices hold; null mimics billing that is not configured. */
  prices: PlanPrices | null;
};

/** An in-memory billing gateway for tests and the demo seed (no network). */
export function createMemoryBillingGateway(): MemoryBillingGateway {
  const gateway: MemoryBillingGateway = {
    checkouts: [],
    seats: [],
    subscriptions: new Map(),
    configured: true,
    prices: {
      baseMonthly: price({ amountMinor: BILLING_PLAN.baseMonthlyMinor, interval: "MONTH" }),
      baseYearly: price({ amountMinor: BILLING_PLAN.baseYearlyMinor, interval: "YEAR" }),
      seat: price({ amountMinor: BILLING_PLAN.seatMonthlyMinor, interval: "MONTH" }),
    },
    isConfigured: async () => gateway.configured,
    createCustomer: async () => ok({ value: { customerId: `cus_memory_${createId()}` } }),
    createCheckout: async (input) => {
      gateway.checkouts.push(input);
      return ok({ value: { url: `https://checkout.stripe.test/${input.customerId}` } });
    },
    createPortal: async ({ customerId }) =>
      ok({ value: { url: `https://billing.stripe.test/${customerId}` } }),
    getSubscription: async ({ subscriptionId }) => {
      const found = gateway.subscriptions.get(subscriptionId);
      if (found) return ok({ value: found });
      return err({ error: new AppError({ code: "NOT_FOUND", message: "No subscription" }) });
    },
    findSubscription: async ({ customerId }) =>
      ok({
        value:
          [...gateway.subscriptions.values()].find((sub) => sub.customerId === customerId) ?? null,
      }),
    listSubscriptions: async () => {
      const items = [...gateway.subscriptions.values()].map((sub) => ({
        ...sub,
        customerEmail: null,
        startedAt: sub.startedAt ?? null,
        endedAt: sub.endedAt ?? null,
      }));
      return ok({ value: { items, truncated: false } });
    },
    setSeats: async ({ subscriptionId, quantity }) => {
      gateway.seats.push({ subscriptionId, quantity });
      const found = gateway.subscriptions.get(subscriptionId);
      if (found) gateway.subscriptions.set(subscriptionId, { ...found, seatQuantity: quantity });
      return ok({ value: true });
    },
    getPrices: async () => ok({ value: gateway.prices }),
  };
  return gateway;
}
