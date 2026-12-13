import { PageContainer } from "@bibi/ui";
import { getTranslations } from "next-intl/server";
import { SiteScreenshot } from "./site-screenshot";
import { SiteSectionHeading } from "./site-section-heading";

export type SiteTablesProps = { locale: string };

/** Table booking: the heading on the right, the evening on a desktop and on a phone below it. */
export async function SiteTables({ locale }: SiteTablesProps) {
  const t = await getTranslations("site.tables");
  return (
    <section id="tables" aria-labelledby="tables-title" className="scroll-mt-6 border-t">
      <PageContainer className="grid gap-10 py-16 md:py-24">
        <SiteSectionHeading
          id="tables-title"
          label={t("label")}
          title={t("title")}
          lead={t("body")}
          className="lg:justify-self-end"
        />
        <div className="grid items-end gap-6 md:grid-cols-4">
          <SiteScreenshot
            shot="tables"
            locale={locale}
            alt={t("alt")}
            sizes="(min-width: 768px) 75vw, 100vw"
            className="hidden md:col-span-3 md:block"
          />
          <SiteScreenshot
            shot="phone"
            locale={locale}
            alt={t("phoneAlt")}
            sizes="(min-width: 768px) 25vw, 80vw"
            className="mx-auto max-w-xs md:max-w-none"
          />
        </div>
      </PageContainer>
    </section>
  );
}
