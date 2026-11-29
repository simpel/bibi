import type { ListedSubscription } from "../../features/billing/gateway";
import type { PlatformDb } from "../types";
import type { BillingSubscriptionRow, SubscriptionDifference, SubscriptionSide } from "./schema";

type Account = Awaited<ReturnType<PlatformDb["billingAccount"]["findMany"]>>[number];
type Org = { id: string; name: string; slug: string };

const stripeSide = ({ sub }: { sub: ListedSubscription }): SubscriptionSide => ({
  ...{ status: sub.status, interval: sub.interval, extraSeats: sub.seatQuantity },
  ...{ currentPeriodEnd: sub.currentPeriodEnd, cancelAtPeriodEnd: sub.cancelAtPeriodEnd },
});

const bibiSide = ({ account }: { account: Account }) => ({
  subscriptionId: account.stripeSubscriptionId,
  ...{ status: account.subscriptionStatus, interval: account.interval },
  ...{ extraSeats: account.extraSeats, currentPeriodEnd: account.currentPeriodEnd },
  cancelAtPeriodEnd: account.cancelAtPeriodEnd,
});

const text = ({ value }: { value: unknown }) =>
  value === null || value === undefined
    ? null
    : value instanceof Date
      ? value.toISOString()
      : String(value);

type DiffInput = { sub: ListedSubscription; bibi: ReturnType<typeof bibiSide> | null };

/** Where Stripe and Bibi disagree, field by field; everything differs without a billing row. */
function differencesOf({ sub, bibi }: DiffInput): SubscriptionDifference[] {
  const stripe = { subscription: sub.subscriptionId, ...stripeSide({ sub }) };
  const mirror = bibi ? { subscription: bibi.subscriptionId, ...bibi } : null;
  const fields = Object.keys(stripe) as (keyof typeof stripe)[];
  return fields
    .map((field) => ({
      field,
      stripe: text({ value: stripe[field] }),
      bibi: text({ value: mirror?.[field] }),
    }))
    .filter((difference) => difference.stripe !== difference.bibi);
}

/** Loads the billing rows and organizations the listed subscriptions point at, in two reads. */
async function loadOwners({ db, items }: { db: PlatformDb; items: ListedSubscription[] }) {
  const metaIds = items.flatMap((sub) => (sub.organizationId ? [sub.organizationId] : []));
  const accounts = await db.billingAccount.findMany({
    where: {
      OR: [
        { stripeSubscriptionId: { in: items.map((sub) => sub.subscriptionId) } },
        { stripeCustomerId: { in: items.map((sub) => sub.customerId) } },
        { organizationId: { in: metaIds } },
      ],
    },
  });
  const orgIds = [...new Set([...accounts.map((row) => row.organizationId), ...metaIds])];
  const organizations: Org[] = await db.organization.findMany({
    where: { id: { in: orgIds } },
    select: { id: true, name: true, slug: true },
  });
  return { accounts, organizations };
}

/**
 * Pairs each Stripe subscription with its organization: by the stored subscription id, then the
 * customer, then the organization id Stripe keeps in the subscription's metadata.
 */
export async function toSubscriptionRows({
  db,
  items,
}: {
  db: PlatformDb;
  items: ListedSubscription[];
}): Promise<BillingSubscriptionRow[]> {
  const { accounts, organizations } = await loadOwners({ db, items });
  return items.map((sub) => {
    const account =
      accounts.find((row) => row.stripeSubscriptionId === sub.subscriptionId) ??
      accounts.find((row) => row.stripeCustomerId === sub.customerId) ??
      accounts.find((row) => row.organizationId === sub.organizationId) ??
      null;
    const orgId = account?.organizationId ?? sub.organizationId;
    const organization = organizations.find((org) => org.id === orgId) ?? null;
    const bibi = account ? bibiSide({ account }) : null;
    return {
      ...{ subscriptionId: sub.subscriptionId, customerId: sub.customerId },
      ...{ customerEmail: sub.customerEmail, organization, stripe: stripeSide({ sub }), bibi },
      differences: differencesOf({ sub, bibi }),
    };
  });
}
