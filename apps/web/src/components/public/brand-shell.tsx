import { getEnv } from "@bibi/config";
import type { PublicBrand } from "@bibi/core/schemas";
import { Wordmark } from "@bibi/ui";
import { MailIcon, PhoneIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { CSSProperties, ReactNode } from "react";
import { PUBLIC_BRANDED, PUBLIC_PLAIN } from "@/components/public/brand-theme";

export type BrandShellProps = { brand: PublicBrand; title: string; children: ReactNode };

/** An image's address on this host: the brand's URL is absolute, the page may be on another origin. */
function localPath({ url }: { url: string }): string {
  try {
    return new URL(url).pathname;
  } catch {
    return url;
  }
}

/** The organization's phone and email as large tap targets, when it gave them. */
async function ContactLinks({ brand }: { brand: PublicBrand }) {
  const t = await getTranslations("quotePage.contact");
  if (!brand.contactPhone && !brand.contactEmail) return null;
  const link =
    "inline-flex min-h-11 items-center gap-1.5 rounded-sm outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";
  return (
    <div className="flex flex-wrap justify-center gap-x-5">
      {brand.contactPhone ? (
        <a href={`tel:${brand.contactPhone.replace(/\s+/g, "")}`} className={link}>
          <PhoneIcon aria-hidden className="size-4" />
          {t("call", { phone: brand.contactPhone })}
        </a>
      ) : null}
      {brand.contactEmail ? (
        <a href={`mailto:${brand.contactEmail}`} className={link}>
          <MailIcon aria-hidden className="size-4" />
          {t("email", { email: brand.contactEmail })}
        </a>
      ) : null}
    </div>
  );
}

/**
 * A customer page's frame (quote and payment pages, ADR 0124): the organization's cover, logo,
 * name and accent colour on plain white, its contact details and "Powered by Bibi" below. Built
 * for a phone.
 */
export async function BrandShell({ brand, title, children }: BrandShellProps) {
  const t = await getTranslations("quotePage");
  const { PUBLIC_ORIGIN, WEB_ORIGIN } = getEnv();
  const accent = brand.accentColor;
  const style = accent ? ({ "--brand": accent } as CSSProperties) : undefined;
  return (
    <div
      style={style}
      className={`fixed inset-0 overflow-y-auto bg-white text-foreground ${PUBLIC_PLAIN} ${accent ? PUBLIC_BRANDED : ""}`}
    >
      <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col px-4 py-6 sm:px-6 sm:py-10">
        {brand.coverUrl ? (
          // biome-ignore lint/performance/noImgElement: the organization's upload, streamed by the brand route
          <img
            src={localPath({ url: brand.coverUrl })}
            alt=""
            className="mb-6 aspect-[5/2] w-full rounded-lg object-cover"
          />
        ) : null}
        <header className="flex items-center gap-3">
          {brand.logoUrl ? (
            // biome-ignore lint/performance/noImgElement: the organization's upload, streamed by the brand route
            <img
              src={localPath({ url: brand.logoUrl })}
              alt={t("logoAlt", { organization: brand.organizationName })}
              className="size-14 shrink-0 object-contain"
            />
          ) : null}
          <div className="min-w-0">
            <p className="truncate text-sm text-muted-foreground">{brand.organizationName}</p>
            <h1 className="text-xl font-semibold tracking-tight text-balance">{title}</h1>
          </div>
        </header>
        <div className="grid gap-6 pt-6">{children}</div>
        <footer className="mt-auto flex flex-col items-center gap-3 pt-12 text-sm text-muted-foreground">
          <ContactLinks brand={brand} />
          <a
            href={PUBLIC_ORIGIN ?? WEB_ORIGIN}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-sm text-xs outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t("poweredBy")}
            <Wordmark size={16} className="text-current" />
          </a>
        </footer>
      </div>
    </div>
  );
}
