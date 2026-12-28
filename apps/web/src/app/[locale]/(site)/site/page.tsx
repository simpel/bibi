import { getEnv } from "@bibi/config";
import { resolveLocale } from "@bibi/i18n";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SitePage } from "@/features/site/ui/site-page";
import { getSitePlanText } from "@/features/site/ui/site-plan-text";
import { shareImages } from "@/lib/share-images";

type SiteRouteProps = { params: Promise<{ locale: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: SiteRouteProps): Promise<Metadata> {
  const { WEB_ORIGIN } = getEnv();
  const locale = resolveLocale({ value: (await params).locale });
  const t = await getTranslations({ locale, namespace: "site" });
  const common = await getTranslations({ locale, namespace: "common" });
  const { amount, trialDays } = await getSitePlanText();
  const title = t("metaTitle");
  const description = t("metaDescription", { amount, trialDays });
  const images = shareImages({ alt: common("appName") });
  return {
    title,
    description,
    openGraph: {
      siteName: common("appName"),
      title,
      description,
      type: "website",
      locale,
      url: `/${locale}`,
      images: images.openGraph,
    },
    twitter: { card: "summary_large_image", title, description, images: images.twitter },
    metadataBase: new URL(WEB_ORIGIN),
    alternates: { canonical: `/${locale}` },
  };
}

/** The public front page (ADR 0073, 0125): `/`, `/sv` and `/en` render it, never a redirect. */
export default async function SiteRoute({ params }: SiteRouteProps) {
  const locale = resolveLocale({ value: (await params).locale });
  setRequestLocale(locale);
  const appUrl = new URL(getEnv().WEB_ORIGIN).origin;
  return <SitePage locale={locale} appUrl={appUrl} />;
}
