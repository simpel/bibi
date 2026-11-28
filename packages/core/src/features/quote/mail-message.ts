import { getEnv } from "@bibi/config";
import { getLogger } from "@bibi/logger";
import { ok, type Result } from "../../errors/result";
import { createNumberFormat } from "../../number/number-format";
import type { OperationContext } from "../../operations/types";
import { DEFAULT_CLOCK_FORMAT, DEFAULT_DATE_FORMAT } from "../../time/display-formats";
import { formatClock } from "../../time/format-clock";
import { formatDate } from "../../time/format-date";
import { effectiveTimeZone } from "../../time/time-zone";
import { brandImageUrl, loadBrand } from "../organization-profile/brand";
import { getQuoteMailer, type QuoteMailKind } from "./mail-port";

type Ctx = { context: Pick<OperationContext, "db" | "organizationId"> };

/** Customer emails are Swedish until a contact has a language of its own. */
const LOCALE = "sv" as const;

/** The customer's quote page: the token is the credential (ADR 0124). */
export function quoteUrl({ token, locale = LOCALE }: { token: string; locale?: "sv" | "en" }) {
  return `${getEnv().WEB_ORIGIN}/${locale}/quote/${token}`;
}

/** The sent quote with its order's contact, or null when there is nobody to mail. */
async function loadMailFacts({ context, quoteId }: Ctx & { quoteId: string }) {
  const row = await context.db.quote.findFirst({
    where: { id: quoteId, publicToken: { not: null }, validUntil: { not: null } },
    select: {
      ...{ version: true, publicToken: true, validUntil: true, totalInclVatMinor: true },
      order: {
        select: {
          reference: true,
          title: true,
          contact: { select: { name: true, email: true } },
        },
      },
    },
  });
  const email = row?.order.contact?.email;
  if (!row?.publicToken || !row.validUntil || !email) return null;
  return { ...row, publicToken: row.publicToken, validUntil: row.validUntil, email };
}

/**
 * Mails the order's contact about a sent quote, after the commit (ADR 0058, 0124): the link to
 * the quote page, or the reminder. No contact email or no mailer means no mail; a failed send is
 * logged and reported as `false`, never a failed command.
 */
export async function mailQuote({
  context,
  quoteId,
  kind,
}: Ctx & { quoteId: string; kind: QuoteMailKind }): Promise<Result<boolean>> {
  const mailer = getQuoteMailer();
  const facts = await loadMailFacts({ context, quoteId });
  if (!mailer || !facts) return ok({ value: false });
  const [brand, profile] = await Promise.all([
    loadBrand({ context }),
    context.db.organizationProfile.findFirst({ select: { timeZone: true } }),
  ]);
  const timeZone = effectiveTimeZone({ organization: profile });
  const at = { locale: LOCALE, timeZone, instant: facts.validUntil };
  const date = formatDate({ ...at, dateFormat: DEFAULT_DATE_FORMAT });
  const clock = formatClock({ ...at, clockFormat: DEFAULT_CLOCK_FORMAT });
  const numbers = createNumberFormat({
    locale: LOCALE,
    formats: { numberFormat: null, moneyFormat: null },
  });
  const { organizationId } = context;
  const sent = await mailer({
    kind,
    locale: LOCALE,
    to: facts.email,
    brand: {
      name: brand.organizationName,
      ...(brand.logoKey ? { logoUrl: brandImageUrl({ organizationId, kind: "logo" }) } : {}),
      ...(brand.accentColor ? { accentColor: brand.accentColor } : {}),
      ...(brand.contactPhone ? { phone: brand.contactPhone } : {}),
      ...(brand.contactEmail ? { email: brand.contactEmail } : {}),
    },
    quote: {
      contactName: facts.order.contact?.name ?? "",
      orderReference: facts.order.reference,
      ...(facts.order.title ? { orderTitle: facts.order.title } : {}),
      version: facts.version,
      validUntilLabel: `${date}, ${clock}`,
      totalLabel: numbers.money({ minor: facts.totalInclVatMinor }),
    },
    quoteUrl: quoteUrl({ token: facts.publicToken }),
  });
  if (!sent.ok) getLogger().warn({ event: "quote.mailFailed", kind, quoteId });
  return ok({ value: sent.ok });
}
