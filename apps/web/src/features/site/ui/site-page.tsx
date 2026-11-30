import { getTranslations } from "next-intl/server";
import { SiteCta } from "./site-cta";
import { SiteFeatures } from "./site-features";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { SiteHero } from "./site-hero";
import { SiteMore } from "./site-more";
import { SitePrice } from "./site-price";
import { SkipLink } from "./skip-link";

type SitePageProps = { locale: string; appUrl: string };

/**
 * The public front page, for everyone. It reads the session only to pick the buttons.
 * Story: the whole visit in one system (hero) → three promises → four sections (the visit, the day, the restaurant, the assistant)
 * → price → start → everything else.
 */
export async function SitePage({ locale, appUrl }: SitePageProps) {
  const t = await getTranslations("site");
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SkipLink label={t("skipToContent")} />
      <SiteHeader locale={locale} appUrl={appUrl} />
      <main id="main" tabIndex={-1}>
        <SiteHero locale={locale} appUrl={appUrl} />
        <SiteFeatures />
        <SitePrice locale={locale} appUrl={appUrl} />
        <SiteCta locale={locale} appUrl={appUrl} />
        <SiteMore />
      </main>
      <SiteFooter />
    </div>
  );
}
