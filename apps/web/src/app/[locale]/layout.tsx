import { getEnv } from "@bibi/config";
import { resolveLocale } from "@bibi/i18n";
import { routing } from "@bibi/i18n/routing";
import type { Metadata } from "next";
import { Archivo, Schibsted_Grotesk, Source_Serif_4 } from "next/font/google";
import localFont from "next/font/local";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { Providers } from "@/components/providers";
import { CONSENT_COOKIE, parseConsent } from "@/features/consent/lib/consent-cookie";
import { ConsentProvider } from "@/features/consent/ui/consent-provider";
import { DevUserSwitcherSlot } from "@/features/dev/ui/dev-user-switcher-slot";
import { pickSurfaceMessages, ROOT_NAMESPACES } from "@/i18n/surface-messages";
import { DisplayFormatsProvider } from "@/lib/time/display-formats-provider";
import { loadDisplayFormats } from "@/server/display-formats";
import webPackage from "../../../package.json";
import "../globals.css";
import { shareImages } from "@/lib/share-images";

// Typefaces from the design system; tokens.css reads these variables.
const sans = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-schibsted-grotesk",
  display: "swap",
});

const serif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-source-serif",
  display: "swap",
  axes: ["opsz"],
});

const wide = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
  axes: ["wdth"],
});

// Schibsted Grotesk's tabular digits as plain digits, for `tabular-nums` (see base.css in @bibi/ui).
const tabular = localFont({
  src: "../../../../../packages/ui/src/fonts/schibsted-tabular.woff2",
  variable: "--font-schibsted-tabular",
  weight: "400 900",
  display: "swap",
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0030-0039, U+2212" }],
});

type LocaleLayoutProps = { children: ReactNode; params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: Pick<LocaleLayoutProps, "params">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: resolveLocale({ value: locale }),
    namespace: "common",
  });
  const appName = t("appName");
  const images = shareImages({ alt: appName });
  return {
    title: {
      default: appName,
      template: `%s · ${appName}`,
    },
    metadataBase: new URL(getEnv().BETTER_AUTH_URL),
    openGraph: {
      siteName: appName,
      title: appName,
      type: "website",
      locale,
      images: images.openGraph,
    },
    twitter: { card: "summary_large_image", title: appName, images: images.twitter },
    // The released version (release-please bumps package.json), readable in the page source.
    other: { "app-version": webPackage.version },
  };
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [formats, cookieStore] = await Promise.all([loadDisplayFormats(), cookies()]);
  const consent = parseConsent({ value: cookieStore.get(CONSENT_COOKIE)?.value });
  // Read env only after cookies(): the image build prerenders without runtime env.
  const { UMAMI_ORIGIN, UMAMI_WEBSITE_ID } = getEnv();
  const umami =
    UMAMI_ORIGIN && UMAMI_WEBSITE_ID
      ? { origin: UMAMI_ORIGIN, websiteId: UMAMI_WEBSITE_ID }
      : undefined;
  return (
    <html
      lang={locale}
      className={`${sans.variable} ${serif.variable} ${wide.variable} ${tabular.variable} motion-safe:scroll-smooth`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body>
        <NextIntlClientProvider
          messages={pickSurfaceMessages({ locale, namespaces: ROOT_NAMESPACES })}
        >
          <DisplayFormatsProvider formats={formats}>
            <Providers>
              <ConsentProvider initialConsent={consent} umami={umami}>
                {children}
              </ConsentProvider>
            </Providers>
            <DevUserSwitcherSlot />
          </DisplayFormatsProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
