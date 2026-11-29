import type { BillingFinancialsDto } from "@bibi/core";
import { Alert, AlertDescription, AlertTitle, StatCard, StatCards } from "@bibi/ui";
import { AlertCircleIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { getNumberFormat } from "@/server/number-format";

export type StripeBalancesProps = { financials: BillingFinancialsDto };

/** Bibi's own Stripe balances, or why there are none. */
export async function StripeBalances({ financials }: StripeBalancesProps) {
  const [t, numbers] = await Promise.all([
    getTranslations("admin.billing.financials"),
    getNumberFormat(),
  ]);
  if (!financials.configured) {
    return (
      <Alert>
        <AlertCircleIcon className="size-4" />
        <AlertTitle>{t("title")}</AlertTitle>
        <AlertDescription>{t("notConfigured")}</AlertDescription>
      </Alert>
    );
  }
  const [available] = financials.available;
  const [pending] = financials.pending;
  const money = ({ amount }: { amount: { amount: number; currency: string } | undefined }) =>
    numbers.money({
      minor: amount?.amount ?? 0,
      currency: amount?.currency ?? financials.currency,
    });
  const hint = ({ amount }: { amount: { currency: string } | undefined }) =>
    (amount?.currency ?? financials.currency).toUpperCase();
  return (
    <div className="grid gap-4">
      {financials.error ? (
        <Alert variant="destructive">
          <AlertCircleIcon className="size-4" />
          <AlertTitle>{t("title")}</AlertTitle>
          <AlertDescription>{financials.error}</AlertDescription>
        </Alert>
      ) : null}
      <StatCards>
        <StatCard
          label={t("availableBalance")}
          tone="positive"
          value={money({ amount: available })}
          hint={hint({ amount: available })}
        />
        <StatCard
          label={t("pendingBalance")}
          tone="pending"
          value={money({ amount: pending })}
          hint={hint({ amount: pending })}
        />
      </StatCards>
    </div>
  );
}
