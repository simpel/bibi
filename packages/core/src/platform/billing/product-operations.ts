import { z } from "zod";
import { openSecret } from "../../crypto/secret-box";
import { AppError } from "../../errors/app-error";
import { err, ok, type Result } from "../../errors/result";
import { BILLING_PLAN } from "../../features/billing/plan";
import { clearPlanPricesCache } from "../../features/billing/plan-prices";
import { definePlatformOperation } from "../define-platform-operation";
import type { PlatformHandlerContext } from "../types";
import { loadConfigRow, saveConfig } from "./config-store";
import { existingPrices, PRICE_SPECS, type StripeLookupPrice } from "./provision-prices";
import {
  BillingProductListOutputSchema,
  type BillingProductRow,
  BillingProductSyncOutputSchema,
} from "./schema";

type Row = Awaited<ReturnType<typeof loadConfigRow>>;
type ProductKey = keyof typeof PRICE_SPECS;

/** Where each product's price id is stored on the config row. */
const COLUMNS = {
  baseMonthly: "basePriceMonthlyId",
  baseYearly: "basePriceYearlyId",
  seatMonthly: "seatPriceId",
} as const satisfies Record<ProductKey, string>;

type RowsInput = { prices: StripeLookupPrice[]; row: Row };

/** Each product as Stripe prices it beside the price Bibi uses now. */
export function toProductRows({ prices, row }: RowsInput): BillingProductRow[] {
  return (Object.keys(PRICE_SPECS) as ProductKey[]).map((key) => {
    const spec = PRICE_SPECS[key];
    const found = prices.find((price) => price.lookup_key === spec.lookupKey) ?? null;
    const usedPriceId = row?.[COLUMNS[key]] ?? null;
    const interval = (found?.recurring?.interval ?? spec.interval) === "year" ? "YEAR" : "MONTH";
    const state = !found ? "missingInStripe" : found.id === usedPriceId ? "inUse" : "newerInStripe";
    return {
      ...{ key, interval, currency: found?.currency ?? BILLING_PLAN.currency },
      ...{ stripeMinor: found?.unit_amount ?? null, stripePriceId: found?.id ?? null },
      ...{ usedPriceId, state },
    };
  });
}

/** The stored row and the prices Stripe holds for the plan's lookup keys; null without a key. */
async function readStripe({
  context,
}: {
  context: PlatformHandlerContext;
}): Promise<Result<{ row: Row; prices: StripeLookupPrice[] } | null>> {
  const row = await loadConfigRow(context);
  if (!row?.secretKeySealed) return ok({ value: null });
  const secretKey = openSecret({ sealed: row.secretKeySealed });
  if (!secretKey.ok) return secretKey;
  const prices = await existingPrices({ secretKey: secretKey.value });
  return prices.ok ? ok({ value: { row, prices: prices.value } }) : prices;
}

export const listBillingProducts = definePlatformOperation({
  name: "billingProduct.list",
  kind: "query",
  description: "Bibi's products as Stripe prices them, and whether Bibi uses Stripe's price yet.",
  input: z.object({}),
  output: BillingProductListOutputSchema,
  handler: async ({ context }) => {
    const read = await readStripe({ context });
    if (!read.ok) return read;
    if (!read.value) return ok({ value: { configured: false, items: [] } });
    return ok({ value: { configured: true, items: toProductRows(read.value) } });
  },
});

export const syncBillingProducts = definePlatformOperation({
  name: "billingProduct.sync",
  kind: "command",
  description:
    "Take each product's price from Stripe (the source of truth), by lookup key. New " +
    "subscriptions pay it; Stripe itself is never changed.",
  input: z.object({}),
  output: BillingProductSyncOutputSchema,
  entityType: "billingConfig",
  transactionTimeoutMs: 30_000,
  handler: async ({ context }) => {
    const read = await readStripe({ context });
    if (!read.ok) return read;
    if (!read.value) {
      const message = "Save a Stripe key first.";
      return err({ error: new AppError({ code: "UNAVAILABLE", message }) });
    }
    const rows = toProductRows(read.value);
    const changed = rows.filter((product) => product.state === "newerInStripe");
    const data = Object.fromEntries(
      changed.map((product) => [COLUMNS[product.key], product.stripePriceId]),
    );
    const missing = rows.filter((p) => p.state === "missingInStripe").map((p) => p.key);
    if (changed.length > 0) {
      const updatedBy = context.actor.userId ?? "system";
      const change = await saveConfig({ db: context.db, data, updatedBy });
      clearPlanPricesCache();
      context.recordChange({ entityId: "default", before: change.before, after: change.after });
    }
    return ok({ value: { updated: changed.length, missing } });
  },
});
