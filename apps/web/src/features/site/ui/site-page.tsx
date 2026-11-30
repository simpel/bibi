import { PageContainer } from "@bibi/ui";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/navigation";
import { SiteCta } from "./site-cta";
import { SiteFeatures } from "./site-features";
import { SiteFooterSettings } from "./site-footer-settings";
import { SiteHeader } from "./site-header";
import { SiteHero } from "./site-hero";
import { SiteMore } from "./site-more";
import { SitePrice } from "./site-price";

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
      <SiteHeader locale={locale} appUrl={appUrl} />
      <main>
        <SiteHero locale={locale} appUrl={appUrl} />
        <SiteFeatures />
        <SitePrice locale={locale} appUrl={appUrl} />
        <SiteCta locale={locale} appUrl={appUrl} />
        <SiteMore />
      </main>
      <footer className="border-t py-6 text-sm text-muted-foreground">
        <PageContainer className="flex flex-wrap items-center justify-between gap-4">
          <span>{t("footer")}</span>
          <SiteFooterSettings />
          <nav className="flex gap-6">
            <Link href="/support" className="hover:text-foreground">
              {t("supportLink")}
            </Link>
            <Link href="/developers" className="hover:text-foreground">
              {t("developersLink")}
            </Link>
          </nav>
        </PageContainer>
      </footer>
    </div>
  );
}
