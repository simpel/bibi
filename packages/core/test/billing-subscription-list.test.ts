import { afterEach, describe, expect, it, vi } from "vitest";
import { listAllSubscriptions } from "../src/features/billing/stripe-subscription-list";
import { unwrap } from "./helpers";
import { useStripeEnv } from "./stripe-gateway-helpers";

const keys = {
  secretKey: "sk_test_x",
  prices: { baseMonthly: "price_m", baseYearly: "price_y", seat: "price_s" },
  portalConfigId: null,
};

const raw = ({ id }: { id: string }) => ({
  id,
  customer: { id: `cus_${id}`, email: `${id}@example.test` },
  status: "active",
  metadata: { organizationId: `org_${id}` },
  items: {
    data: [
      { id: `si_${id}`, price: { id: "price_y" }, current_period_end: 1_900_000_000 },
      { id: `si_seat_${id}`, price: { id: "price_s" }, quantity: 3 },
    ],
  },
});

useStripeEnv();

describe("listAllSubscriptions (Stripe HTTP)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("follows has_more with starting_after and reads each subscription", async () => {
    const urls: string[] = [];
    vi.stubGlobal("fetch", async (url: string) => {
      urls.push(url);
      const second = url.includes("starting_after=sub_1");
      const body = second
        ? { data: [raw({ id: "sub_2" })], has_more: false }
        : { data: [raw({ id: "sub_1" })], has_more: true };
      return new Response(JSON.stringify(body), { status: 200 });
    });
    const list = unwrap({ result: await listAllSubscriptions({ keys }) });
    expect(urls).toHaveLength(2);
    expect(urls[0]).toContain("status=all");
    expect(list.truncated).toBe(false);
    expect(list.items.map((sub) => sub.subscriptionId)).toEqual(["sub_1", "sub_2"]);
    expect(list.items[0]).toMatchObject({
      ...{ customerId: "cus_sub_1", customerEmail: "sub_1@example.test" },
      ...{ organizationId: "org_sub_1", interval: "YEAR", seatQuantity: 3 },
    });
  });
});
