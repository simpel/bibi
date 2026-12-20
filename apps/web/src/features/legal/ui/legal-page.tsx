import { getEnv } from "@bibi/config";
import { resolveLocale } from "@bibi/i18n";
import { PageContainer } from "@bibi/ui";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { CookieSettingsButton } from "@/features/consent/ui/cookie-settings-button";
import { Link } from "@/lib/navigation";

export type LegalPageKey = "legalPage" | "accessibilityPage";

export type LegalPageProps = { locale: string; page: LegalPageKey };

/** The page texts are addressed by key strings built from the page; the typed catalog cannot follow that. */
type Translate = {
  (key: string): string;
  rich: (
    key: string,
    values: Record<string, string | ((chunks: ReactNode) => ReactNode)>,
  ) => ReactNode;
};

/** Sections that point to an outside source; the label is the section's `linkLabel` text. */
const SECTION_LINKS: Partial<Record<string, string>> = {
  hosting: "https://www.hetzner.com/unternehmen/zertifizierung",
};

const SECTIONS = {
  legalPage: ["data", "roles", "hosting", "analytics", "cookies", "rights", "terms"],
  accessibilityPage: ["scope", "standard", "status", "feedback", "enforcement"],
} as const;

/** A public text page (legal information, accessibility statement): title, intro, sections and contact. */
export async function LegalPage({ locale, page }: LegalPageProps) {
  const t = (await getTranslations({
    locale: resolveLocale({ value: locale }),
    namespace: "legal",
  })) as unknown as Translate;
  const email = getEnv().SUPPORT_EMAIL;
  const contactLabel = t(`${page}.sections.contact.title`);
  return (
    <PageContainer className="grid max-w-3xl gap-10 py-16 sm:py-24">
      <header className="grid gap-4">
        <h1 className="text-balance text-4xl sm:text-5xl">{t(`${page}.title`)}</h1>
        <p className="text-sm text-muted-foreground">{t(`${page}.updated`)}</p>
        <p className="text-pretty text-lg text-muted-foreground">{t(`${page}.intro`)}</p>
      </header>
      {SECTIONS[page].map((id) => (
        <section key={id} id={id} className="grid scroll-mt-8 gap-3">
          <h2 className="text-xl">{t(`${page}.sections.${id}.title`)}</h2>
          {t(`${page}.sections.${id}.body`)
            .split("\n\n")
            .map((paragraph) => (
              <p key={paragraph} className="text-pretty leading-7 text-muted-foreground">
                {paragraph}
              </p>
            ))}
          {SECTION_LINKS[id] ? (
            <a
              href={SECTION_LINKS[id]}
              target="_blank"
              rel="noopener noreferrer"
              className="w-fit text-foreground underline"
            >
              {t(`${page}.sections.${id}.linkLabel`)}
            </a>
          ) : null}
          {id === "cookies" ? (
            <CookieSettingsButton className="w-fit text-foreground underline" />
          ) : null}
        </section>
      ))}
      <section className="grid gap-3">
        <h2 className="text-xl">{contactLabel}</h2>
        <p className="leading-7 text-muted-foreground">
          {email ? (
            t.rich("contactWithEmail", {
              email,
              mail: (chunks) => (
                <a href={`mailto:${email}`} className="text-foreground underline">
                  {chunks}
                </a>
              ),
            })
          ) : (
            <Link href="/support" className="text-foreground underline">
              {t("contactWithoutEmail")}
            </Link>
          )}
        </p>
      </section>
    </PageContainer>
  );
}
