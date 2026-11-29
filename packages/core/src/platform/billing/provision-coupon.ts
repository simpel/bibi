import { ok, type Result } from "../../errors/result";
import { BILLING_FIRST_YEAR_COUPON, BILLING_PLAN } from "../../features/billing/plan";
import { billingStripeRequest } from "../../features/billing/stripe-billing-request";

/**
 * The launch offer's coupon (ADR 0095): percent off the first invoice only, by a fixed id. An
 * existing coupon with that id is kept; Stripe never changes a coupon's amount.
 */
export async function provisionCoupon({ secretKey }: { secretKey: string }): Promise<Result<true>> {
  const found = await billingStripeRequest({
    ...{ secretKey, method: "GET" },
    path: `/coupons/${BILLING_FIRST_YEAR_COUPON}`,
  });
  if (found.ok) return ok({ value: true });
  const created = await billingStripeRequest({
    ...{ secretKey, method: "POST", path: "/coupons" },
    params: {
      ...{ id: BILLING_FIRST_YEAR_COUPON, name: "First year, launch offer" },
      ...{ percent_off: BILLING_PLAN.firstYearPercentOff, duration: "once" },
    },
  });
  return created.ok ? ok({ value: true }) : created;
}
