import type { BillingFinancialsDto } from "@bibi/core";
import { StatCard, StatCards } from "@bibi/ui";
import { getTranslations } from "next-intl/server";
import { getNumberFormat } from "@/server/number-format";

export type FinancialOverviewProps = { financials: BillingFinancialsDto };

/** Bibi's own subscriptions and recurring revenue, as the organizations' billing rows hold them. */
export async function FinancialOverview({ financials }: FinancialOverviewProps) {
  const [t, numbers] = await Promise.all([
    getTranslations("admin.billing.financials"),
    getNumberFormat(),
  ]);
  const mrrText =
    financials.mrrMinor !== null
      ? numbers.money({ minor: financials.mrrMinor, currency: financials.currency })
      : null;
  return (
    <StatCards>
      <StatCard
        label={t("activeSubscriptions")}
        tone="neutral"
        value={financials.activeSubscriptions}
      />
      {mrrText ? (
        <StatCard
          label={t("mrr")}
          tone="positive"
          value={mrrText}
          hint={t("mrrHint", { count: financials.activeSubscriptions })}
        />
      ) : null}
    </StatCards>
  );
}
