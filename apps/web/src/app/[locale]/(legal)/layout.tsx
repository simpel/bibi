import { resolveLocale } from "@bibi/i18n";
import { PageContainer, Wordmark } from "@bibi/ui";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { SkipLink } from "@/features/site/ui/skip-link";
import { Link } from "@/lib/navigation";

type LegalLayoutProps = { children: ReactNode; params: Promise<{ locale: string }> };

/** The public text pages: a plain top bar with the wordmark and a way back to the start page. */
export default async function LegalLayout({ children, params }: LegalLayoutProps) {
  const locale = resolveLocale({ value: (await params).locale });
  setRequestLocale(locale);
  const [site, t] = await Promise.all([
    getTranslations({ locale, namespace: "site" }),
    getTranslations({ locale, namespace: "legal" }),
  ]);
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SkipLink label={site("skipToContent")} />
      <header className="border-b">
        <PageContainer className="flex items-center justify-between gap-6 py-4">
          <Link href="/" aria-label={t("back")}>
            <Wordmark size="md" aria-label={site("brand")} />
          </Link>
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
            {t("back")}
          </Link>
        </PageContainer>
      </header>
      <main id="main" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}
