import type { Locale } from "@bibi/i18n";
import { getTranslations } from "next-intl/server";
import { DeferredSection } from "@/components/states/deferred-section";
import { ErrorState } from "@/components/states/error-state";
import { PageHeader } from "@/components/states/page-header";
import { handleLoadError } from "@/server/load-error";
import { platformOperations } from "@/server/platform-operations";
import { runPlatformOperation } from "@/server/run-platform-operation";
import { PlanProducts } from "./plan-products";
import { StripeActivityView } from "./stripe-activity-card";
import { StripeBalances } from "./stripe-balances";
import { StripeInvoicesTable } from "./stripe-invoices-table";
import { StripeSettingsDialog } from "./stripe-settings-dialog";
import { StripeTransactionsTable } from "./stripe-transactions-table";
import { SubscriptionsSection } from "./subscriptions-section";

export type StripeAdminViewProps = { locale: Locale };

/** `/mothership/stripe`: Bibi's own Stripe account: setup, balances, subscriptions, payments. */
export async function StripeAdminView({ locale }: StripeAdminViewProps) {
  const ops = platformOperations();
  const [t, billing, config, financials] = await Promise.all([
    getTranslations("admin.stripe"),
    getTranslations("admin.billing"),
    runPlatformOperation({ operation: ops.getBillingConfig, input: {} }),
    runPlatformOperation({ operation: ops.getBillingFinancials, input: {} }),
  ]);
  const header = (
    <PageHeader
      title={t("title")}
      description={t("description")}
      actions={
        config.ok ? (
          <StripeSettingsDialog
            config={config.value}
            productsNode={<PlanProducts config={config.value} />}
          />
        ) : null
      }
    />
  );
  if (!config.ok || !financials.ok) {
    const error = !config.ok ? config.error : financials.ok ? null : financials.error;
    return (
      <div className="grid gap-6">
        {header}
        {error ? <ErrorState errorKey={handleLoadError({ error, locale })} /> : null}
      </div>
    );
  }
  return (
    <div className="grid gap-6">
      {header}
      <StripeBalances financials={financials.value} />
      <DeferredSection>
        <SubscriptionsSection locale={locale} />
      </DeferredSection>
      {financials.value.configured ? (
        <section className="grid gap-3">
          <div>
            <h2 className="text-base font-semibold">{billing("financials.title")}</h2>
            <p className="text-sm text-muted-foreground">{billing("financials.description")}</p>
          </div>
          <StripeActivityView
            transactionsNode={
              <StripeTransactionsTable transactions={financials.value.recentTransactions} />
            }
            invoicesNode={<StripeInvoicesTable invoices={financials.value.recentInvoices} />}
          />
        </section>
      ) : null}
    </div>
  );
}
