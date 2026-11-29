import type { BillingProductRow } from "@bibi/core";
import type { Locale } from "@bibi/i18n";
import { Alert, AlertDescription, StatusBadge } from "@bibi/ui";
import { getTranslations } from "next-intl/server";
import { ErrorState } from "@/components/states/error-state";
import { handleLoadError } from "@/server/load-error";
import { getNumberFormat } from "@/server/number-format";
import { platformOperations } from "@/server/platform-operations";
import { runPlatformOperation } from "@/server/run-platform-operation";
import { SyncProductsButton } from "./sync-products-button";

export type ProductsSectionProps = { locale: Locale };

type Translate = Awaited<ReturnType<typeof getTranslations<"admin.stripe.products">>>;

const STATE_COLOR = {
  inUse: "var(--success)",
  newerInStripe: "var(--warning)",
  missingInStripe: "var(--destructive)",
} as const satisfies Record<BillingProductRow["state"], string>;

function ProductBadge({ product, t }: { product: BillingProductRow; t: Translate }) {
  return <StatusBadge label={t(`state.${product.state}`)} color={STATE_COLOR[product.state]} />;
}

/** Bibi's products as Stripe prices them (the source of truth), with a sync from Stripe. */
export async function ProductsSection({ locale }: ProductsSectionProps) {
  const [t, names, numbers, listed] = await Promise.all([
    getTranslations("admin.stripe.products"),
    getTranslations("admin.billing.products"),
    getNumberFormat(),
    runPlatformOperation({ operation: platformOperations().listBillingProducts, input: {} }),
  ]);
  const price = ({ minor, product }: { minor: number; product: BillingProductRow }) =>
    names(product.interval === "YEAR" ? "perYear" : "perMonth", {
      price: numbers.money({ minor, currency: product.currency }),
    });
  return (
    <section className="grid gap-3">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold">{t("title")}</h2>
          <p className="text-sm text-muted-foreground">{t("description")}</p>
        </div>
        {listed.ok && listed.value.configured ? <SyncProductsButton /> : null}
      </div>
      {!listed.ok ? (
        <ErrorState inline errorKey={handleLoadError({ error: listed.error, locale })} />
      ) : !listed.value.configured ? (
        <Alert>
          <AlertDescription>{t("notConfigured")}</AlertDescription>
        </Alert>
      ) : (
        <ul className="grid divide-y rounded-lg border">
          {listed.value.items.map((product) => (
            <li key={product.key} className="flex flex-wrap items-center gap-x-6 gap-y-1 px-4 py-3">
              <span className="flex-1 text-sm font-medium">{names(`names.${product.key}`)}</span>
              <span className="text-sm tabular-nums">
                {product.stripeMinor === null
                  ? "–"
                  : price({ minor: product.stripeMinor, product })}
              </span>
              <ProductBadge product={product} t={t} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
