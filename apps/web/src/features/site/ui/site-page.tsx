import { getTranslations } from "next-intl/server";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { SiteHero } from "./site-hero";
import { SiteOrders } from "./site-orders";
import { SitePrice } from "./site-price";
import { SiteRunSheets } from "./site-run-sheets";
import { SiteTables } from "./site-tables";
import { SkipLink } from "./skip-link";

type SitePageProps = { locale: string; appUrl: string };

/**
 * The public front page, for everyone. It reads the session only to pick the buttons.
 * Story: what Bibi is and for whom (hero, with the pipeline) → orders and payment → run sheets
 * → table booking → the price.
 */
export async function SitePage({ locale, appUrl }: SitePageProps) {
  const t = await getTranslations("site");
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SkipLink label={t("skipToContent")} />
      <SiteHeader locale={locale} appUrl={appUrl} />
      <main id="main" tabIndex={-1}>
        <SiteHero locale={locale} appUrl={appUrl} />
        <SiteOrders locale={locale} />
        <SiteRunSheets locale={locale} />
        <SiteTables locale={locale} />
        <SitePrice locale={locale} appUrl={appUrl} />
      </main>
      <SiteFooter />
    </div>
  );
}
