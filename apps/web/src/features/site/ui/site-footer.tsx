import { PageContainer } from "@bibi/ui";
import { getTranslations } from "next-intl/server";
import { CookieSettingsButton } from "@/features/consent/ui/cookie-settings-button";
import { Link } from "@/lib/navigation";
import { SiteFooterSettings } from "./site-footer-settings";

const LINKS = [
  { href: "/support", key: "supportLink" },
  { href: "/developers", key: "developersLink" },
  { href: "/accessibility", key: "accessibilityLink" },
  { href: "/legal", key: "legalLink" },
] as const;

/** The front page's footer: copyright and the settings (language, theme) on one row, the links on the next. */
export async function SiteFooter() {
  const t = await getTranslations("site");
  return (
    <footer className="border-t py-6 text-sm text-muted-foreground">
      <PageContainer className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span>{t("footer")}</span>
          <SiteFooterSettings
            labels={{
              language: t("language"),
              theme: t("theme"),
              themeToLight: t("themeToLight"),
              themeToDark: t("themeToDark"),
              locales: { sv: t("languageSv"), en: t("languageEn") },
            }}
          />
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2">
          {LINKS.map(({ href, key }) => (
            <Link key={href} href={href} className="hover:text-foreground">
              {t(key)}
            </Link>
          ))}
          <CookieSettingsButton className="hover:text-foreground" />
        </nav>
      </PageContainer>
    </footer>
  );
}
