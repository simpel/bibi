import type { Locale } from "@bibi/i18n";
import {
  escapeHtml,
  renderButton,
  renderEmailLayout,
  renderFallbackLink,
  renderHeading,
  renderParagraph,
} from "./layout";
import { getQuoteCopy, type QuoteMailKind } from "./quote-copy";
import { MAIL_COLORS as C, MAIL_FONT_BODY } from "./tokens";
import type { RenderedEmail } from "./types";

export type { QuoteMailKind };

/** Everything a quote mail needs; dates and money arrive already formatted for the organization. */
export type QuoteMailInput = {
  kind: QuoteMailKind;
  locale: Locale;
  to: string;
  brand: {
    name: string;
    logoUrl?: string | null;
    accentColor?: string | null;
    phone?: string | null;
    email?: string | null;
  };
  quote: {
    contactName: string;
    orderReference: number;
    orderTitle?: string | null;
    version: number;
    validUntilLabel: string;
    totalLabel: string;
  };
  quoteUrl: string;
};

export type RenderQuoteEmailInput = Omit<QuoteMailInput, "to">;

const oneLine = ({ value }: { value: string }) => value.replace(/\s+/g, " ").trim();

function detailRow({ label, value }: { label: string; value: string }): string {
  return `<tr>
  <td style="padding: 6px 16px 6px 0; font-family: ${MAIL_FONT_BODY}; font-size: 13px; color: ${C.fgMuted}; vertical-align: top; white-space: nowrap;">${escapeHtml({ value: label })}</td>
  <td style="padding: 6px 0; font-family: ${MAIL_FONT_BODY}; font-size: 15px; color: ${C.fg}; white-space: pre-line;">${escapeHtml({ value })}</td>
</tr>`;
}

/** Pure render of the mail that sends a quote's link, or reminds about it (subject, html, text). */
export function renderQuoteEmail({
  kind,
  locale,
  brand,
  quote,
  quoteUrl,
}: RenderQuoteEmailInput): RenderedEmail {
  const copy = getQuoteCopy({ locale });
  const kindCopy = copy.kinds[kind];
  const organization = oneLine({ value: brand.name });
  const fill = ({ template }: { template: string }) =>
    template.replace("{organization}", organization).replace("{validUntil}", quote.validUntilLabel);
  const subject = fill({ template: kindCopy.subject });
  const greeting = copy.greeting.replace("{name}", oneLine({ value: quote.contactName }));
  const intro = fill({ template: kindCopy.intro });
  const title = quote.orderTitle ? oneLine({ value: quote.orderTitle }) : "";
  const rows = [
    {
      label: copy.order,
      value: title ? `#${quote.orderReference} ${title}` : `#${quote.orderReference}`,
    },
    { label: copy.version, value: String(quote.version) },
    { label: copy.total, value: quote.totalLabel },
    { label: copy.validUntil, value: quote.validUntilLabel },
  ];
  const contact = [brand.phone?.trim(), brand.email?.trim()].filter((part): part is string =>
    Boolean(part),
  );

  const contentHtml = `
${renderHeading({ text: kindCopy.heading })}
${renderParagraph({ text: greeting })}
${renderParagraph({ text: intro })}
<table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin: 8px 0 16px 0;">
${rows.map(detailRow).join("\n")}
</table>
${renderButton({ href: quoteUrl, label: copy.button, accentColor: brand.accentColor })}
${renderParagraph({ text: kindCopy.note, muted: true })}
${contact.length > 0 ? renderParagraph({ text: `${copy.contact}: ${contact.join(" · ")}`, muted: true }) : ""}
${renderFallbackLink({ url: quoteUrl, label: copy.fallback })}
`.trim();

  const html = renderEmailLayout({
    contentHtml,
    locale,
    preheader: intro,
    branding: {
      name: organization,
      logoUrl: brand.logoUrl,
      accentColor: brand.accentColor,
      poweredBy: copy.poweredBy,
    },
  });

  const text = [
    kindCopy.heading,
    greeting,
    intro,
    rows.map(({ label, value }) => `${label}: ${value}`).join("\n"),
    `${copy.button}: ${quoteUrl}`,
    kindCopy.note,
    ...(contact.length > 0 ? [`${copy.contact}: ${contact.join(" · ")}`] : []),
    `— ${organization}`,
  ].join("\n\n");

  return { subject, html, text };
}
