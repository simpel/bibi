import { resolveLocale } from "@bibi/i18n";
import { NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { pickSurfaceMessages, QUOTE_NAMESPACES } from "@/i18n/surface-messages";

type QuoteLayoutProps = { children: ReactNode; params: Promise<{ locale: string }> };

/** The customer's quote page (ADR 0124): no session, no app shell, only the quote words. */
export default async function QuoteLayout({ children, params }: QuoteLayoutProps) {
  const locale = resolveLocale({ value: (await params).locale });
  setRequestLocale(locale);
  return (
    <NextIntlClientProvider
      messages={pickSurfaceMessages({ locale, namespaces: QUOTE_NAMESPACES })}
    >
      {children}
    </NextIntlClientProvider>
  );
}
