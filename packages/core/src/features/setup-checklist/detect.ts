import type { OperationContext } from "../../operations/types";
import type { ProviderKey } from "../../providers/provider-keys";
import { ledgerProviderKeys, providersWith } from "../../providers/registry";
import { getBillingGateway } from "../billing/gateway-registry";
import { loadBillingRow } from "../billing/load-billing";
import { SETUP_STEP_KEYS, type SetupStepKey } from "./schema";

type Context = Pick<OperationContext, "db" | "organizationId" | "actor">;

/** What the organization's data says about one step: shown at all, done, and its record. */
export type StepFacts = { applies: boolean; detected: boolean; subjectId: string | null };

/** Steps with no facts of their own: only a mark ticks them off. */
const MANUAL: StepFacts = { applies: true, detected: false, subjectId: null };
const yes = ({ detected }: { detected: boolean }): StepFacts => ({
  applies: true,
  detected,
  subjectId: null,
});

/** Items enough to call the catalog priced. */
const PRICED_ITEMS = 3;
/** Stripe statuses that pay for the app (as `deriveAccess`), and `past_due` while it retries. */
const PAYING = ["active", "trialing", "past_due"];

/** A connected, not disconnected connection to one of the providers. */
const connected = ({ context, keys }: { context: Context; keys: ProviderKey[] }) =>
  context.db.providerConnection
    .count({
      where: {
        provider: { in: keys },
        status: "CONNECTED",
        disconnectedAt: null,
      },
    })
    .then((count) => count > 0);

async function venueFacts({ context }: { context: Context }) {
  const [profile, rooms, priced] = await Promise.all([
    context.db.organizationProfile.findFirst({
      select: { logoKey: true, legalName: true, exampleCustomerId: true },
    }),
    context.db.item.count({
      where: {
        entityType: { capabilities: { has: "BOOKABLE" } },
        setupLayouts: { some: { status: "ACTIVE" } },
      },
    }),
    context.db.item.count({ where: { priceMinor: { not: null } } }),
  ]);
  return { profile, rooms: rooms > 0, priced: priced >= PRICED_ITEMS };
}

async function tableFacts({ context }: { context: Context }) {
  const [rooms, sittings, page] = await Promise.all([
    context.db.diningRoom.count({}),
    context.db.diningService.count({}),
    context.db.bookingPage.findFirst({ select: { published: true } }),
  ]);
  const applies = rooms > 0;
  return {
    sittings: { applies, detected: sittings > 0, subjectId: null },
    bookingPage: { applies, detected: page?.published ?? false, subjectId: null },
  };
}

async function moneyFacts({ context }: { context: Context }) {
  const collectKeys = providersWith({ capability: "collect" }).map((adapter) => adapter.key);
  const [ledger, collect, configured, billing] = await Promise.all([
    connected({ context, keys: ledgerProviderKeys() }),
    connected({ context, keys: collectKeys }),
    getBillingGateway().isConfigured(),
    loadBillingRow({ context }),
  ]);
  const paying = PAYING.includes(billing?.subscriptionStatus ?? "");
  return {
    accounting: yes({ detected: ledger }),
    payments: yes({ detected: collect }),
    plan: { applies: configured, detected: Boolean(billing?.exempt) || paying, subjectId: null },
  };
}

type UseInput = { context: Context; exampleCustomerId: string | null };

async function useFacts({ context, exampleCustomerId }: UseInput) {
  const notExample = exampleCustomerId ? { customerId: { not: exampleCustomerId } } : {};
  const [members, invited, lists, orders, sheets, example] = await Promise.all([
    context.db.member.count({}),
    context.db.invitation.count({ where: { status: "pending" } }),
    context.db.vocabulary.count({}),
    context.db.order.count({ where: notExample }),
    context.db.runSheet.count({ where: { publishedAt: { not: null } } }),
    exampleCustomerId
      ? context.db.customer.findFirst({
          where: { id: exampleCustomerId, status: { in: ["ACTIVE", "ARCHIVED"] } },
          select: { status: true },
        })
      : null,
  ]);
  return {
    invite: yes({ detected: members > 1 || invited > 0 }),
    lists: yes({ detected: lists > 0 }),
    firstOrder: yes({ detected: orders > 0 }),
    runSheet: yes({ detected: sheets > 0 }),
    examples: {
      applies: example !== null,
      detected: example?.status === "ARCHIVED",
      subjectId: exampleCustomerId,
    },
  };
}

async function personalFacts({ context }: { context: Context }) {
  const userId = context.actor.userId;
  if (!userId) return { workingHours: null, assistant: null };
  const [member, chats] = await Promise.all([
    context.db.member.findFirst({ where: { userId }, select: { id: true } }),
    context.db.conversation.count({
      where: { ownerUserId: userId, status: { in: ["ACTIVE", "ARCHIVED"] } },
    }),
  ]);
  const hours = member
    ? await context.db.hoursDay.count({ where: { memberProfile: { memberId: member.id } } })
    : 0;
  return { workingHours: yes({ detected: hours > 0 }), assistant: yes({ detected: chats > 0 }) };
}

/**
 * The facts of every step, derived on read (spec: setup-checklist). A step missing from the map
 * does not apply to the caller (the personal steps without a signed-in user).
 */
export async function detectSteps({
  context,
}: {
  context: Context;
}): Promise<Map<SetupStepKey, StepFacts>> {
  const [venue, tables, money, personal] = await Promise.all([
    venueFacts({ context }),
    tableFacts({ context }),
    moneyFacts({ context }),
    personalFacts({ context }),
  ]);
  const exampleCustomerId = venue.profile?.exampleCustomerId ?? null;
  const use = await useFacts({ context, exampleCustomerId });
  const facts: Record<SetupStepKey, StepFacts | null> = {
    brand: yes({ detected: Boolean(venue.profile?.logoKey && venue.profile.legalName) }),
    rooms: yes({ detected: venue.rooms }),
    prices: yes({ detected: venue.priced }),
    statuses: MANUAL,
    ...tables,
    ...money,
    ...use,
    ...personal,
  };
  const applying = new Map<SetupStepKey, StepFacts>();
  for (const key of SETUP_STEP_KEYS) {
    const fact = facts[key];
    if (fact?.applies) applying.set(key, fact);
  }
  return applying;
}
