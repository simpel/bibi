import { afterEach, describe, expect, it, vi } from "vitest";
import { BILLING_PLAN } from "../src/index";
import { toProductRows } from "../src/platform/billing/product-operations";
import { provisionPrices } from "../src/platform/billing/provision-prices";
import { unwrap } from "./helpers";
import { useStripeEnv } from "./stripe-gateway-helpers";

type PriceInput = { id: string; lookupKey: string; amount: number; interval?: string };

const stripePrice = ({ id, lookupKey, amount, interval = "month" }: PriceInput) => ({
  ...{ id, lookup_key: lookupKey, unit_amount: amount, product: "prod_bibi" },
  ...{ currency: "sek", recurring: { interval } },
});

const row = {
  basePriceMonthlyId: "price_old_monthly",
  basePriceYearlyId: "price_yearly",
  seatPriceId: "price_seat",
} as Parameters<typeof toProductRows>[0]["row"];

describe("toProductRows (Stripe is the source of truth)", () => {
  it("marks a product in use, newer in Stripe, or missing there", () => {
    const prices = [
      stripePrice({ id: "price_new_monthly", lookupKey: "bibi_base_monthly", amount: 999_000 }),
      stripePrice({
        id: "price_yearly",
        lookupKey: "bibi_base_yearly",
        amount: 5,
        interval: "year",
      }),
    ];
    const rows = toProductRows({ prices, row });
    expect(rows.map((product) => [product.key, product.state, product.stripeMinor])).toEqual([
      ["baseMonthly", "newerInStripe", 999_000],
      ["baseYearly", "inUse", 5],
      ["seatMonthly", "missingInStripe", null],
    ]);
    expect(rows[1]?.interval).toBe("YEAR");
  });
});

useStripeEnv();

describe("provisionPrices", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("uses Stripe's price whatever its amount and creates only a missing one", async () => {
    const posted: string[] = [];
    vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
      if (init.method === "POST") {
        posted.push(String(init.body));
        return new Response(JSON.stringify({ id: "price_new_seat" }), { status: 200 });
      }
      const data = [
        stripePrice({ id: "price_monthly", lookupKey: "bibi_base_monthly", amount: 999_000 }),
        stripePrice({ id: "price_yearly", lookupKey: "bibi_base_yearly", amount: 1 }),
      ];
      return new Response(JSON.stringify({ data }), { status: 200 });
    });
    const result = await provisionPrices({ secretKey: "sk_test_x", productId: "prod_bibi" });
    expect(unwrap({ result })).toEqual({
      ...{ productId: "prod_bibi", basePriceMonthlyId: "price_monthly" },
      ...{ basePriceYearlyId: "price_yearly", seatPriceId: "price_new_seat" },
    });
    expect(posted).toHaveLength(1);
    expect(posted[0]).toContain(`unit_amount=${BILLING_PLAN.seatMonthlyMinor}`);
  });
});
