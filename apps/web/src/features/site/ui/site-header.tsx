import { PageContainer, Wordmark } from "@bibi/ui";
import { getTranslations } from "next-intl/server";
import { SiteActions } from "./site-actions";
import { SiteMenu } from "./site-menu";

export type SiteHeaderProps = { locale: string; appUrl: string };

const SECTIONS = ["orders", "runSheets", "tables", "price"] as const;

/** Top bar: wordmark, then the section links and buttons from `lg`, a menu button below it. */
export async function SiteHeader({ locale, appUrl }: SiteHeaderProps) {
  const t = await getTranslations("site");
  const links = SECTIONS.map((id) => ({ href: `#${id}`, label: t(`nav.${id}`) }));
  return (
    <header className="border-b">
      <PageContainer className="flex items-center justify-between gap-6 py-3">
        <Wordmark size="md" aria-label={t("brand")} />
        <nav
          aria-label={t("nav.label")}
          className="hidden items-center gap-6 text-body-sm text-fg-muted lg:flex"
        >
          {links.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              className="rounded-sm hover:text-fg focus-visible:outline-2 focus-visible:outline-focus"
            >
              {label}
            </a>
          ))}
        </nav>
        <SiteActions
          locale={locale}
          appUrl={appUrl}
          emphasis="quiet"
          login
          className="hidden lg:flex"
        />
        <div className="lg:hidden">
          <SiteMenu
            labels={{ menu: t("nav.menu"), sections: t("nav.label") }}
            links={links}
            actions={
              <SiteActions locale={locale} appUrl={appUrl} login className="mt-auto [&>*]:flex-1" />
            }
          />
        </div>
      </PageContainer>
    </header>
  );
}
