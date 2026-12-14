import { PageContainer } from "@bibi/ui";
import { getTranslations } from "next-intl/server";
import { SiteScreenshot } from "./site-screenshot";
import { SiteSectionHeading } from "./site-section-heading";

const ITEMS = ["matched", "responsibility", "versions", "export"] as const;

export type SiteRunSheetsProps = { locale: string };

/** Requirements and run sheets: the heading over the run sheet on the left and its four facts beside it. */
export async function SiteRunSheets({ locale }: SiteRunSheetsProps) {
  const t = await getTranslations("site.runSheets");
  return (
    <section
      id="runSheets"
      aria-labelledby="runSheets-title"
      className="scroll-mt-6 border-t bg-subtle"
    >
      <PageContainer className="grid gap-10 py-16 md:py-24">
        <SiteSectionHeading
          id="runSheets-title"
          label={t("label")}
          title={t("title")}
          lead={t("body")}
        />
        <div className="grid items-start gap-10 lg:grid-cols-5 lg:gap-12">
          <dl className="grid gap-x-12 md:grid-cols-2 lg:col-span-2 lg:grid-cols-1">
            {ITEMS.map((item) => (
              <div key={item} className="grid gap-1 border-t py-4">
                <dt className="text-subheading">{t(`items.${item}.term`)}</dt>
                <dd className="text-pretty text-fg-muted">{t(`items.${item}.text`)}</dd>
              </div>
            ))}
          </dl>
          <SiteScreenshot
            shot="run-sheet"
            locale={locale}
            alt={t("alt")}
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="lg:order-first lg:col-span-3"
          />
        </div>
      </PageContainer>
    </section>
  );
}
