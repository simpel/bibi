import type { PublicQuoteDto } from "@bibi/core/schemas";
import { getTranslations } from "next-intl/server";
import { BrandShell } from "@/components/public/brand-shell";
import { getDateTimeFormat } from "@/server/date-time-format";
import { getNumberFormat } from "@/server/number-format";
import { pickedTotals, quoteBlocks } from "../lib/quote-picks";
import { OpenQuote } from "./open-quote";
import { QuoteLines } from "./quote-lines";
import { QuoteOutcome } from "./quote-outcome";
import { QuoteTotals } from "./quote-totals";

export type QuotePageProps = { quote: PublicQuoteDto; token: string };

/**
 * What the customer sees at `/quote/<token>` (ADR 0124): the quote with the organization's brand,
 * and either the three answers while it is open or how it stands once it is not. A closed quote
 * is read-only and rendered on the server; only an open one ships the interactive part.
 */
export async function QuotePage({ quote, token }: QuotePageProps) {
  const [t, format, numbers] = await Promise.all([
    getTranslations("quotePage"),
    getDateTimeFormat(),
    getNumberFormat(),
  ]);
  const { brand } = quote;
  const open = quote.state === "OPEN";
  const money = ({ minor }: { minor: number }) => numbers.money({ minor });
  const summary = [
    t("reference", { reference: quote.orderReference, version: quote.version }),
    quote.contactName ? t("forContact", { name: quote.contactName }) : null,
    quote.orderTitle,
    quote.buyerReference ? t("buyerReference", { reference: quote.buyerReference }) : null,
    t("validUntil", {
      date: format.dateTime({ instant: quote.validUntil, timeZone: quote.timeZone }),
    }),
  ].filter((line) => line !== null);
  return (
    <BrandShell brand={brand} title={t("title", { organization: brand.organizationName })}>
      <ul className="grid gap-0.5 text-sm text-muted-foreground">
        {summary.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <QuoteOutcome quote={quote} format={format} />
      {open ? (
        <OpenQuote token={token} quote={{ ...quote, organization: brand.organizationName }} />
      ) : (
        <>
          <QuoteLines blocks={quoteBlocks({ lines: quote.lines, groups: [] })} money={money} />
          <QuoteTotals totals={pickedTotals({ ...quote, picks: {} })} money={money} />
          {quote.terms ? (
            <section className="grid gap-1">
              <h2 className="text-sm text-muted-foreground">{t("terms")}</h2>
              <p className="whitespace-pre-wrap break-words text-sm">{quote.terms}</p>
            </section>
          ) : null}
        </>
      )}
    </BrandShell>
  );
}
