import { resolveLocale } from "@bibi/i18n";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { loadPublicQuote } from "@/features/quote-page/server/load-public-quote";
import { QuotePage } from "@/features/quote-page/ui/quote-page";
import { pageTitle } from "@/lib/page-metadata";

type QuotePageRouteProps = { params: Promise<{ locale: string; token: string }> };

export const dynamic = "force-dynamic";

/** The URL is the credential: no indexing, and no Referer to anyone else (ADR 0124). */
export async function generateMetadata({ params }: QuotePageRouteProps) {
  const { locale, token } = await params;
  const quote = await loadPublicQuote({ token });
  const meta = quote
    ? await pageTitle({
        locale,
        namespace: "quotePage",
        key: "metaTitle",
        values: { organization: quote.brand.organizationName },
      })
    : { title: "Quote" };
  return { ...meta, robots: { index: false, follow: false }, referrer: "no-referrer" };
}

/** The customer's quote page (ADR 0124): addressed by an unguessable token, no sign-in. */
export default async function QuoteRoute({ params }: QuotePageRouteProps) {
  const { locale: rawLocale, token } = await params;
  setRequestLocale(resolveLocale({ value: rawLocale }));
  const quote = await loadPublicQuote({ token });
  if (!quote) notFound();
  return <QuotePage quote={quote} token={token} />;
}
