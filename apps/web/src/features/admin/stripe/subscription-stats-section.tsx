import type { Locale } from "@bibi/i18n";
import { CountByMonthChart, StatCard, StatCards } from "@bibi/ui";
import { getTranslations } from "next-intl/server";
import { ErrorState } from "@/components/states/error-state";
import { monthLabelOf } from "@/features/finance/lib/month-label";
import { handleLoadError } from "@/server/load-error";
import { getNumberFormat } from "@/server/number-format";
import { platformOperations } from "@/server/platform-operations";
import { runPlatformOperation } from "@/server/run-platform-operation";

export type SubscriptionStatsSectionProps = { locale: Locale };

/** Paying subscriptions and their extra seats now, and paid subscriptions month by month. */
export async function SubscriptionStatsSection({ locale }: SubscriptionStatsSectionProps) {
  const [t, finance, numbers, stats] = await Promise.all([
    getTranslations("admin.stripe.stats"),
    getTranslations("finance"),
    getNumberFormat(),
    runPlatformOperation({
      operation: platformOperations().getBillingSubscriptionStats,
      input: {},
    }),
  ]);
  if (!stats.ok)
    return <ErrorState inline errorKey={handleLoadError({ error: stats.error, locale })} />;
  if (!stats.value.configured) return null;
  const monthLabel = monthLabelOf({ label: (values) => finance("monthLabel", values) });
  return (
    <section className="grid gap-4">
      <StatCards>
        <StatCard
          label={t("paidSubscriptions")}
          tone="positive"
          value={numbers.number({ value: stats.value.paidSubscriptions })}
        />
        <StatCard
          label={t("extraSeats")}
          tone="neutral"
          value={numbers.number({ value: stats.value.extraSeats })}
          hint={t("extraSeatsHint")}
        />
      </StatCards>
      <div className="grid gap-2 rounded-xl border p-4">
        <h2 className="text-base font-semibold">{t("chartTitle")}</h2>
        <CountByMonthChart
          label={t("chartTitle")}
          categoryLabel={finance("charts.month")}
          valueLabel={t("paidSubscriptions")}
          months={stats.value.months.map((month) => ({
            label: monthLabel({ month: month.month }),
            point: {
              value: month.paidSubscriptions,
              text: numbers.number({ value: month.paidSubscriptions }),
            },
          }))}
        />
      </div>
    </section>
  );
}
