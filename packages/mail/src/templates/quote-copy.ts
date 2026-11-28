import { getCatalog, type Locale } from "@bibi/i18n";

export type QuoteMailKind = "sent" | "reminder";

type KindCopy = { subject: string; heading: string; intro: string; note: string };

export type QuoteCopy = {
  greeting: string;
  order: string;
  version: string;
  total: string;
  validUntil: string;
  button: string;
  contact: string;
  fallback: string;
  poweredBy: string;
  kinds: Record<QuoteMailKind, KindCopy>;
};

export function getQuoteCopy({ locale }: { locale: Locale }): QuoteCopy {
  const catalog = getCatalog({ locale }) as unknown as { email: { quote: QuoteCopy } };
  return catalog.email.quote;
}
