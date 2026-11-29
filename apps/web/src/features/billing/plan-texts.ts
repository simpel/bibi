import "server-only";
import { BILLING_PLAN, type BillingDto } from "@bibi/core";
import { getTranslations } from "next-intl/server";
import { getNumberFormat } from "@/server/number-format";
import type { PlanOption } from "./ui/plan-picker";

export type PlanTextsInput = {
  prices: BillingDto["prices"];
  includedSeats: number;
  /** Never subscribed: the yearly plan shows the launch offer that checkout applies. */
  firstSubscription: boolean;
};

export type PlanTexts = { plans: PlanOption[]; seats: string; seatPrice: string };

/** Both plans and the seat line, formatted on the server in the user's money format. */
export async function planTexts({
  prices,
  includedSeats,
  firstSubscription,
}: PlanTextsInput): Promise<PlanTexts> {
  const [t, numbers] = await Promise.all([getTranslations("billing.plans"), getNumberFormat()]);
  const { currency, baseMonthlyMinor, baseYearlyMinor, seatMonthlyMinor } = prices;
  const money = ({ minor }: { minor: number }) => numbers.money({ minor, currency });
  const saving = money({ minor: Math.max(0, baseMonthlyMinor * 12 - baseYearlyMinor) });
  const seatPrice = money({ minor: seatMonthlyMinor });
  const offer = firstSubscription && BILLING_PLAN.firstYearPercentOff > 0;
  const percent = BILLING_PLAN.firstYearPercentOff;
  const firstYear = money({ minor: Math.round((baseYearlyMinor * (100 - percent)) / 100) });
  return {
    plans: [
      {
        interval: "MONTH",
        title: t("month"),
        price: t("monthPrice", { price: money({ minor: baseMonthlyMinor }) }),
        note: t("monthNote"),
        badge: null,
      },
      {
        interval: "YEAR",
        title: t("year"),
        price: t("yearPrice", { price: money({ minor: baseYearlyMinor }) }),
        note: offer ? t("yearOfferNote", { firstYear, percent }) : t("yearNote", { saving }),
        badge: offer ? t("offerBadge", { percent }) : t("saveBadge"),
      },
    ],
    seats: t("seats", { included: includedSeats, price: seatPrice }),
    seatPrice,
  };
}
