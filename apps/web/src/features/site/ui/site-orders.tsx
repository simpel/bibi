import { PageContainer } from "@bibi/ui";
import { getTranslations } from "next-intl/server";
import { SiteScreenshot } from "./site-screenshot";
import { SiteSectionHeading } from "./site-section-heading";

const POINTS = ["accounting", "accounts", "refunds"] as const;

export type SiteOrdersProps = { locale: string };

/** Orders and payment: text with three facts on the left, the order page wide on the right. */
export async function SiteOrders({ locale }: SiteOrdersProps) {
  const t = await getTranslations("site.orders");
  return (
    <section id="orders" aria-labelledby="orders-title" className="scroll-mt-6 border-t">
      <PageContainer className="grid items-start gap-10 py-16 md:py-24 lg:grid-cols-5 lg:gap-12">
        <div className="grid gap-6 lg:col-span-2">
          <SiteSectionHeading id="orders-title" label={t("label")} title={t("title")} />
          <p className="text-pretty text-body-lg text-fg-muted">{t("body")}</p>
          <ul className="grid divide-y border-y">
            {POINTS.map((point) => (
              <li key={point} className="py-3 text-pretty text-body">
                {t(`points.${point}`)}
              </li>
            ))}
          </ul>
        </div>
        <SiteScreenshot
          shot="order"
          locale={locale}
          alt={t("alt")}
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="aspect-square object-cover object-left-top md:aspect-auto lg:col-span-3"
        />
      </PageContainer>
    </section>
  );
}
