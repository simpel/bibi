import { PageContainer, Wordmark } from "@bibi/ui";
import { getTranslations } from "next-intl/server";
import { SiteActions } from "./site-actions";

export type SiteHeaderProps = { locale: string; appUrl: string };

/** Top bar: the wordmark and the buttons, no section links. */
export async function SiteHeader({ locale, appUrl }: SiteHeaderProps) {
  const t = await getTranslations("site");
  return (
    <header>
      <PageContainer className="flex items-center justify-between gap-6 py-4">
        <Wordmark size="xl" aria-label={t("brand")} />
        <SiteActions locale={locale} appUrl={appUrl} login />
      </PageContainer>
    </header>
  );
}
