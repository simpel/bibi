/** Bibi's one plan (ADR 0095). Amounts in öre, excluding VAT (Stripe Tax adds it). */
export const BILLING_PLAN = {
  currency: "sek",
  trialDays: 14,
  includedSeats: 10,
  baseMonthlyMinor: 499_000,
  /** 12 months with 10 % off, rounded to 4 490 a month. */
  baseYearlyMinor: 5_388_000,
  /** Off the first yearly invoice for an organization that never subscribed (launch offer). */
  firstYearPercentOff: 50,
  /** Per extra seat and month, on every plan, never discounted. */
  seatMonthlyMinor: 4_900,
} as const;

/** Stripe lookup keys: `billingConfig.update` finds or creates the prices by them. */
export const BILLING_LOOKUP_KEYS = {
  baseMonthly: "bibi_base_monthly",
  baseYearly: "bibi_base_yearly",
  seatMonthly: "bibi_seat_monthly",
} as const;

/** The launch offer's Stripe coupon, by a fixed id: `billingConfig.update` creates it once. */
export const BILLING_FIRST_YEAR_COUPON = "bibi_first_year_50";

/** How long `billing.remindAdmins` waits before mailing the admins again. */
export const REMIND_INTERVAL_MS = 60 * 60 * 1000;

const DAY_MS = 24 * 60 * 60 * 1000;

export type TrialEndInput = { organizationCreatedAt: Date; trialEndsAt: Date | null };

/** The trial's end: the stored override, else the organization's creation plus the trial. */
export function effectiveTrialEnd({ organizationCreatedAt, trialEndsAt }: TrialEndInput): Date {
  return trialEndsAt ?? new Date(organizationCreatedAt.getTime() + BILLING_PLAN.trialDays * DAY_MS);
}
