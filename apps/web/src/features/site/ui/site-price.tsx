import { PageContainer } from "@bibi/ui";
import { CheckIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { SiteActions } from "./site-actions";
import { getSitePlanText } from "./site-plan-text";
import { SiteSectionHeading } from "./site-section-heading";

const ROWS = ["seats", "extraSeat", "yearly", "offer"] as const;
const FEATURES = ["orders", "payments", "runSheets", "tables", "assistant", "api"] as const;

export type SitePriceProps = { locale: string; appUrl: string };

/** The published price (ADR 0095): what is included on the left, the amount and its terms on the right. Amounts come from Stripe. */
export async function SitePrice({ locale, appUrl }: SitePriceProps) {
  const [t, plan] = await Promise.all([getTranslations("site.price"), getSitePlanText()]);
  const { hasYearlyDiscount, ...values } = plan;
  const rows = ROWS.filter((row) => row !== "yearly" || hasYearlyDiscount);
  return (
    <section id="price" aria-labelledby="price-title" className="scroll-mt-6 border-t">
      <PageContainer className="grid items-start gap-10 py-16 md:py-24 lg:grid-cols-2 lg:gap-16">
        <div className="grid gap-8">
          <SiteSectionHeading
            id="price-title"
            label={t("label")}
            title={t("title")}
            lead={t("lead", values)}
          />
          <ul className="grid gap-3">
            {FEATURES.map((feature) => (
              <li key={feature} className="grid grid-cols-[auto_1fr] items-start gap-3">
                <CheckIcon aria-hidden className="mt-0.5 size-5 text-fg" />
                <span className="text-pretty">{t(`features.${feature}`)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="grid gap-6 rounded-lg border p-6 md:p-8">
          <p className="grid gap-1">
            <span className="font-wide text-figure-lg tabular-nums">{t("amount", values)}</span>
            <span className="text-fg-muted">{t("unit")}</span>
          </p>
          {/* Terms take their own width (Swedish ones are long in the wide face); rows share it. */}
          <dl className="grid divide-y border-y sm:grid-cols-[max-content_1fr]">
            {rows.map((row) => (
              <div
                key={row}
                className="grid gap-1 py-3 sm:col-span-2 sm:grid-cols-subgrid sm:items-baseline sm:gap-x-6"
              >
                <dt className="font-wide text-label text-fg-muted uppercase">
                  {t(`rows.${row}.term`)}
                </dt>
                <dd className="text-pretty">{t(`rows.${row}.value`, values)}</dd>
              </div>
            ))}
          </dl>
          <SiteActions locale={locale} appUrl={appUrl} />
        </div>
      </PageContainer>
    </section>
  );
}
