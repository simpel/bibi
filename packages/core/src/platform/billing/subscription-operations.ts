import { getDb } from "@bibi/db";
import { z } from "zod";
import { AppError } from "../../errors/app-error";
import { err, ok } from "../../errors/result";
import { applyBillingSignal } from "../../features/billing/apply-signal-operation";
import { getBillingGateway } from "../../features/billing/gateway-registry";
import { createSystemContext } from "../../operations/context";
import { execute } from "../../operations/execute";
import { definePlatformOperation } from "../define-platform-operation";
import {
  BillingSubscriptionListOutputSchema,
  type BillingSubscriptionRow,
  BillingSubscriptionStatsSchema,
  BillingSubscriptionSyncInputSchema,
  BillingSubscriptionSyncOutputSchema,
} from "./schema";
import { toSubscriptionRows } from "./subscription-rows";
import { subscriptionStats } from "./subscription-stats";

export const listBillingSubscriptions = definePlatformOperation({
  name: "billingSubscription.list",
  kind: "query",
  mcp: true,
  description:
    "Every subscription in Bibi's Stripe account beside the organization it belongs to, " +
    "with the fields where Stripe and Bibi disagree.",
  input: z.object({}),
  output: BillingSubscriptionListOutputSchema,
  handler: async ({ context }) => {
    const gateway = getBillingGateway();
    if (!(await gateway.isConfigured()))
      return ok({ value: { configured: false, truncated: false, items: [] } });
    const listed = await gateway.listSubscriptions();
    if (!listed.ok) return listed;
    const items = await toSubscriptionRows({ db: context.db, items: listed.value.items });
    return ok({ value: { configured: true, truncated: listed.value.truncated, items } });
  },
});

export const getBillingSubscriptionStats = definePlatformOperation({
  name: "billingSubscription.stats",
  kind: "query",
  mcp: true,
  description:
    "Paying subscriptions and their extra seats now, and paid subscriptions per month for the " +
    "last year, read from Stripe.",
  input: z.object({}),
  output: BillingSubscriptionStatsSchema,
  handler: async () => {
    const gateway = getBillingGateway();
    if (!(await gateway.isConfigured())) {
      const empty = { paidSubscriptions: 0, extraSeats: 0, months: [] };
      return ok({ value: { configured: false, ...empty } });
    }
    const listed = await gateway.listSubscriptions();
    if (!listed.ok) return listed;
    const stats = subscriptionStats({ items: listed.value.items, now: new Date() });
    return ok({ value: { configured: true, ...stats } });
  },
});

type Outcome = "updated" | "unchanged" | "unmatched" | "failed";

/**
 * Takes Stripe's extra seats onto the billing row when they differ (Stripe is the source of
 * truth). Written outside the platform transaction and before the signal, so its seat sync finds
 * nothing to push back.
 */
async function pullSeats({ row }: { row: BillingSubscriptionRow }): Promise<boolean> {
  const { organization, bibi, stripe } = row;
  if (!organization || !bibi || bibi.extraSeats === stripe.extraSeats) return false;
  if (bibi.subscriptionId && bibi.subscriptionId !== row.subscriptionId) return false;
  await getDb().billingAccount.update({
    where: { organizationId: organization.id },
    data: { extraSeats: stripe.extraSeats },
  });
  return true;
}

/** One subscription through the webhook's own path, as SYSTEM in its organization. */
async function pull({ row }: { row: BillingSubscriptionRow }): Promise<Outcome> {
  if (!row.organization) return "unmatched";
  const seats = await pullSeats({ row });
  const context = createSystemContext({ organizationId: row.organization.id });
  const input = { subscriptionId: row.subscriptionId };
  const done = await execute({ operation: applyBillingSignal, input, context });
  if (!done.ok) return "failed";
  return done.value.changed || seats ? "updated" : "unchanged";
}

export const syncBillingSubscriptions = definePlatformOperation({
  name: "billingSubscription.sync",
  kind: "command",
  description:
    "Copy subscriptions from Stripe (the source of truth) onto the organizations' billing: " +
    "status, interval, period and extra seats, like the webhook. One subscription, or all.",
  input: BillingSubscriptionSyncInputSchema,
  output: BillingSubscriptionSyncOutputSchema,
  // Each subscription is read back from Stripe in turn; a full sync takes longer than 5 s.
  transactionTimeoutMs: 120_000,
  handler: async ({ input, context }) => {
    const listed = await getBillingGateway().listSubscriptions();
    if (!listed.ok) return listed;
    const all = await toSubscriptionRows({ db: context.db, items: listed.value.items });
    const rows = input.subscriptionId
      ? all.filter((row) => row.subscriptionId === input.subscriptionId)
      : all;
    if (input.subscriptionId && rows.length === 0)
      return err({ error: new AppError({ code: "NOT_FOUND", message: "No such subscription" }) });
    const counts = { updated: 0, unchanged: 0, unmatched: 0, failed: 0 };
    for (const row of rows) counts[await pull({ row })] += 1;
    return ok({ value: counts });
  },
});
