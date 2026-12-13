import { PageContainer } from "@bibi/ui";
import { getTranslations } from "next-intl/server";
import { SiteSectionHeading } from "./site-section-heading";

const ITEMS = ["matched", "responsibility", "versions", "export"] as const;

/** Requirements and run sheets: no picture, the heading over a two-column list of what happens. */
export async function SiteRunSheets() {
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
        <dl className="grid gap-x-12 md:grid-cols-2">
          {ITEMS.map((item) => (
            <div key={item} className="grid gap-1 border-t py-4">
              <dt className="text-subheading">{t(`items.${item}.term`)}</dt>
              <dd className="text-pretty text-fg-muted">{t(`items.${item}.text`)}</dd>
            </div>
          ))}
        </dl>
      </PageContainer>
    </section>
  );
}
