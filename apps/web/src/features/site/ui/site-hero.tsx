import { PageContainer } from "@bibi/ui";
import { getTranslations } from "next-intl/server";
import { SiteActions } from "./site-actions";
import { SiteScreenshot } from "./site-screenshot";

export type SiteHeroProps = { locale: string; appUrl: string };

/** What Bibi does, one action, then the pipeline as it looks in the app. */
export async function SiteHero({ locale, appUrl }: SiteHeroProps) {
  const t = await getTranslations("site.hero");
  return (
    <section aria-labelledby="hero-title">
      <PageContainer className="grid gap-12 pt-10 pb-16 md:pt-16 md:pb-24">
        <div className="grid max-w-3xl gap-6">
          <h1 id="hero-title" className="text-balance text-title md:text-display">
            {t("heading")}
          </h1>
          <p className="max-w-2xl text-pretty text-body-lg text-fg-muted">{t("lead")}</p>
          <SiteActions locale={locale} appUrl={appUrl} />
        </div>
        <div className="overflow-hidden rounded-lg">
          <SiteScreenshot
            shot="pipeline"
            locale={locale}
            alt={t("alt")}
            sizes="(min-width: 1280px) 1216px, 100vw"
            priority
            className="aspect-square object-cover object-left-top md:aspect-auto"
          />
        </div>
      </PageContainer>
    </section>
  );
}
