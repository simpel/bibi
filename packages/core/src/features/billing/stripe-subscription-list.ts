import { z } from "zod";
import { ok, type Result } from "../../errors/result";
import { stripeBadResponse } from "../../providers/stripe/stripe-bad-response";
import type { BillingKeys } from "./billing-config";
import type { ListedSubscription, SubscriptionList } from "./gateway";
import { billingStripeRequest } from "./stripe-billing-request";
import { SubscriptionSchema, toSubscription } from "./stripe-subscription";

const PAGE_SIZE = 100;
/** At most this many pages (1 000 subscriptions); the list says when it stopped early. */
const MAX_PAGES = 10;

const PageSchema = z.object({ data: z.array(SubscriptionSchema), has_more: z.boolean() });

const emailOf = ({ customer }: z.infer<typeof SubscriptionSchema>) =>
  typeof customer === "string" ? null : (customer.email ?? null);

/** Every subscription in Bibi's Stripe account, any status, newest first, page by page. */
export async function listAllSubscriptions({
  keys,
}: {
  keys: BillingKeys;
}): Promise<Result<SubscriptionList>> {
  const items: ListedSubscription[] = [];
  let after: string | undefined;
  for (let page = 0; page < MAX_PAGES; page++) {
    const listed = await billingStripeRequest({
      ...{ secretKey: keys.secretKey, method: "GET", path: "/subscriptions" },
      params: {
        ...{ status: "all", limit: PAGE_SIZE, expand: ["data.customer"] },
        ...(after ? { starting_after: after } : {}),
      },
    });
    if (!listed.ok) return listed;
    const parsed = PageSchema.safeParse(listed.value);
    if (!parsed.success) return stripeBadResponse({ what: "subscription list" });
    for (const raw of parsed.data.data) {
      const { subscription } = toSubscription({ raw, keys });
      items.push({
        ...{ ...subscription, customerEmail: emailOf(raw) },
        startedAt: raw.start_date ? new Date(raw.start_date * 1000) : null,
        endedAt: raw.ended_at ? new Date(raw.ended_at * 1000) : null,
      });
    }
    after = parsed.data.data.at(-1)?.id;
    if (!parsed.data.has_more || !after) return ok({ value: { items, truncated: false } });
  }
  return ok({ value: { items, truncated: true } });
}
