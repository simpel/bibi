import type { OrderLine, Quote } from "@bibi/db";
import type { OperationContext } from "../../operations/types";
import { nowOf } from "../../time/now";
import { effectiveTimeZone } from "../../time/time-zone";
import { loadBrand, toPublicBrand } from "../organization-profile/brand";
import { publicLines } from "../payment/public-document";
import { totalIsFrom } from "./line-totals";
import { quoteUrl } from "./mail-message";
import type {
  PublicQuoteDto,
  PublicQuoteGroup,
  PublicQuoteLine,
  PublicQuoteState,
} from "./public-schema";

type Ctx = { context: Pick<OperationContext, "db" | "organizationId" | "now"> };

const LINE_ORDER = [{ position: "asc" as const }, { id: "asc" as const }];

export type QuoteByToken = Quote & { lines: OrderLine[] };

/** The sent quote a page token addresses, with its frozen lines; null for a DRAFT or none. */
export async function quoteByToken({ context, token }: Ctx & { token: string }) {
  return context.db.quote.findFirst({
    where: { publicToken: token, quoteStatus: { not: "DRAFT" } },
    include: { lines: { orderBy: LINE_ORDER } },
  });
}

/** How the page shows the version: OPEN only while SENT and valid (ADR 0124). */
export function publicState({ context, quote }: Ctx & { quote: Quote }): PublicQuoteState {
  const { quoteStatus, validUntil } = quote;
  if (quoteStatus === "SENT") {
    return validUntil && validUntil > nowOf({ context }) ? "OPEN" : "EXPIRED";
  }
  if (quoteStatus === "DRAFT") return "EXPIRED";
  return quoteStatus;
}

/** The lines as the customer received them, and the option groups they may still pick in. */
function linesAndGroups({ rows }: { rows: readonly OrderLine[] }) {
  const lines: PublicQuoteLine[] = publicLines({ rows }).map(({ row, line }) => ({
    ...line,
    lineId: row.lineId,
    totalInclVatMinor: row.totalExclVatMinor + row.vatMinor,
    alternativeGroupId: row.alternativeGroupId,
  }));
  const groups = new Map<string, PublicQuoteGroup>();
  for (const row of rows) {
    if (!row.alternativeGroupId) continue;
    const group = groups.get(row.alternativeGroupId) ?? {
      id: row.alternativeGroupId,
      name: row.alternativeGroupName ?? "",
      chosen: row.alternativeGroupChosen === true,
      optionLineIds: [],
    };
    group.optionLineIds.push(row.lineId);
    groups.set(group.id, group);
  }
  return { lines, groups: [...groups.values()] };
}

/** The newest SENT version of the same order, for a superseded page to point to. */
async function newerUrl({ context, quote }: Ctx & { quote: Quote }) {
  if (quote.quoteStatus !== "SUPERSEDED") return null;
  const newest = await context.db.quote.findFirst({
    where: { orderId: quote.orderId, quoteStatus: "SENT", publicToken: { not: null } },
    orderBy: { version: "desc" },
    select: { publicToken: true },
  });
  return newest?.publicToken ? quoteUrl({ token: newest.publicToken }) : null;
}

/** Everything the customer's quote page shows (ADR 0124); no internal ids but the line ids. */
export async function toPublicQuote({
  context,
  quote,
}: Ctx & { quote: QuoteByToken }): Promise<PublicQuoteDto | null> {
  const [order, brand, profile, newer] = await Promise.all([
    context.db.order.findFirst({
      where: { id: quote.orderId },
      select: { reference: true, title: true, buyerReference: true, contact: true },
    }),
    loadBrand({ context }),
    context.db.organizationProfile.findFirst({ select: { timeZone: true } }),
    newerUrl({ context, quote }),
  ]);
  if (!order || !quote.validUntil) return null;
  const { totalExclVatMinor, totalInclVatMinor } = quote;
  const state = publicState({ context, quote });
  const answered = state !== "OPEN" && state !== "EXPIRED" && state !== "SUPERSEDED";
  return {
    brand: toPublicBrand({ brand, organizationId: context.organizationId }),
    state,
    orderReference: order.reference,
    orderTitle: order.title,
    buyerReference: order.buyerReference,
    contactName: order.contact?.name ?? null,
    version: quote.version,
    validUntil: quote.validUntil,
    timeZone: effectiveTimeZone({ organization: profile }),
    terms: quote.terms,
    ...linesAndGroups({ rows: quote.lines }),
    totals: {
      ...{ totalExclVatMinor, totalInclVatMinor },
      vatMinor: totalInclVatMinor - totalExclVatMinor,
      totalIsFrom: totalIsFrom({ lines: quote.lines }),
      deductions: [],
      amountDueMinor: totalInclVatMinor,
    },
    acceptedByName: quote.acceptedByName,
    answeredAt: answered ? quote.statusChangedAt : null,
    customerMessage: quote.customerMessage,
    newerUrl: newer,
  };
}
