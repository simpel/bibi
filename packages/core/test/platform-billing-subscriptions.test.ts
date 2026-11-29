import { getDb } from "@bibi/db";
import { createId } from "@paralleldrive/cuid2";
import { describe, expect, it } from "vitest";
import {
  type BillingSubscription,
  createPlatformContext,
  createPlatformOperations,
  type ExecuteContext,
  executePlatform,
} from "../src/index";
import { useMemoryBilling } from "./billing-helpers";
import { unwrap } from "./helpers";
import { withInviter } from "./invitation-helpers";

const ops = createPlatformOperations({ listCompatibleModels: async () => [] });
const admin = createPlatformContext({
  actor: { type: "user", userId: `admin_${createId()}` },
  platformRole: "superadmin",
});

const subscriptionOf = ({ organizationId, customerId }: Partial<BillingSubscription>) => ({
  ...{ subscriptionId: `sub_${createId()}`, customerId: customerId ?? `cus_${createId()}` },
  ...{ organizationId: organizationId ?? null, status: "active", interval: "MONTH" as const },
  ...{ currentPeriodEnd: null, cancelAtPeriodEnd: false, seatQuantity: 0 },
});

/** An organization whose billing row knows its Stripe customer but no subscription yet. */
async function customerOrg(): Promise<{ context: ExecuteContext; customerId: string }> {
  const context = await withInviter();
  const customerId = `cus_${createId()}`;
  await getDb().billingAccount.create({
    data: { organizationId: context.organizationId, stripeCustomerId: customerId },
  });
  return { context, customerId };
}

describe("billingSubscription.list and .sync (Stripe → Bibi)", () => {
  const billing = useMemoryBilling();

  it("pairs subscriptions with organizations, shows differences and pulls them in", async () => {
    const { context, customerId } = await customerOrg();
    const { organizationId } = context;
    const matched = subscriptionOf({ organizationId, customerId });
    const stray = subscriptionOf({});
    billing.gateway().subscriptions.set(matched.subscriptionId, matched);
    billing.gateway().subscriptions.set(stray.subscriptionId, stray);

    const list = () =>
      executePlatform({ operation: ops.listBillingSubscriptions, input: {}, context: admin });
    const before = unwrap({ result: await list() });
    const row = before.items.find((item) => item.subscriptionId === matched.subscriptionId);
    expect(row?.organization?.id).toBe(organizationId);
    expect(row?.differences.map((d) => d.field)).toEqual(["subscription", "status", "interval"]);
    const orphan = before.items.find((item) => item.subscriptionId === stray.subscriptionId);
    expect(orphan?.organization).toBeNull();

    const sync = { operation: ops.syncBillingSubscriptions, input: {}, context: admin };
    expect(unwrap({ result: await executePlatform(sync) })).toEqual({
      ...{ updated: 1, unchanged: 0, unmatched: 1, failed: 0 },
    });
    const stored = await getDb().billingAccount.findUniqueOrThrow({ where: { organizationId } });
    expect(stored.subscriptionStatus).toBe("active");
    const after = unwrap({ result: await list() });
    const synced = after.items.find((item) => item.subscriptionId === matched.subscriptionId);
    expect(synced?.differences).toEqual([]);
  });

  it("syncs one subscription and refuses an unknown one", async () => {
    const { context, customerId } = await customerOrg();
    const one = subscriptionOf({ organizationId: context.organizationId, customerId });
    billing.gateway().subscriptions.set(one.subscriptionId, one);
    const run = ({ subscriptionId }: { subscriptionId: string }) =>
      executePlatform({
        operation: ops.syncBillingSubscriptions,
        input: { subscriptionId },
        context: admin,
      });
    expect(unwrap({ result: await run({ subscriptionId: one.subscriptionId }) }).updated).toBe(1);
    const missing = await run({ subscriptionId: "sub_missing" });
    expect(missing.ok ? null : missing.error.code).toBe("NOT_FOUND");
  });

  it("takes extra seats from Stripe and never pushes Bibi's count back", async () => {
    const { context, customerId } = await customerOrg();
    const { organizationId } = context;
    const sub = { ...subscriptionOf({ organizationId, customerId }), seatQuantity: 3 };
    billing.gateway().subscriptions.set(sub.subscriptionId, sub);
    const run = await executePlatform({
      operation: ops.syncBillingSubscriptions,
      input: { subscriptionId: sub.subscriptionId },
      context: admin,
    });
    expect(unwrap({ result: run }).updated).toBe(1);
    const stored = await getDb().billingAccount.findUniqueOrThrow({ where: { organizationId } });
    expect(stored.extraSeats).toBe(3);
    const pushed = billing.gateway().seats.filter((s) => s.subscriptionId === sub.subscriptionId);
    expect(pushed.every((s) => s.quantity === 3)).toBe(true);
  });

  it("is for superadmins only", async () => {
    const someone = createPlatformContext({
      actor: { type: "user", userId: `user_${createId()}` },
      platformRole: null,
    });
    const result = await executePlatform({
      operation: ops.listBillingSubscriptions,
      input: {},
      context: someone,
    });
    expect(result.ok ? null : result.error.code).toBe("FORBIDDEN");
  });
});
