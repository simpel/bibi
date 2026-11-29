import type { Locale } from "@bibi/i18n";
import { getTranslations } from "next-intl/server";
import { ErrorState } from "@/components/states/error-state";
import { PageHeader } from "@/components/states/page-header";
import { handleLoadError } from "@/server/load-error";
import { platformOperations } from "@/server/platform-operations";
import { runPlatformOperation } from "@/server/run-platform-operation";
import { FinancialOverview } from "./financial-overview";
import { ProductBreakdownTable } from "./product-breakdown-table";

export type BillingAdminViewProps = { locale: Locale };

/** `/mothership/billing` (ADR 0095 §1): Bibi's own revenue. Stripe itself is `/mothership/stripe`. */
export async function BillingAdminView({ locale }: BillingAdminViewProps) {
  const [t, financials] = await Promise.all([
    getTranslations("admin.billing"),
    runPlatformOperation({ operation: platformOperations().getBillingFinancials, input: {} }),
  ]);
  const header = <PageHeader title={t("title")} description={t("description")} />;
  if (!financials.ok) {
    return (
      <div className="grid gap-6">
        {header}
        <ErrorState errorKey={handleLoadError({ error: financials.error, locale })} />
      </div>
    );
  }
  return (
    <div className="grid gap-6">
      {header}
      <FinancialOverview financials={financials.value} />
      <section className="grid gap-3">
        <div>
          <h2 className="text-base font-semibold">{t("productsBreakdown.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("productsBreakdown.description")}</p>
        </div>
        <ProductBreakdownTable
          products={financials.value.products}
          currency={financials.value.currency}
        />
      </section>
    </div>
  );
}
