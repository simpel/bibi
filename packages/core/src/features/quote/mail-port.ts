import type { Result } from "../../errors/result";

/** Which mail about a quote: the link when it is sent, or the reminder before it runs out. */
export type QuoteMailKind = "sent" | "reminder";

/**
 * One mail to the order's contact about a sent quote (ADR 0124), ready to render. The same shape
 * as `@bibi/mail`'s `sendQuoteMail` input, so apps inject that function as the port.
 */
export type QuoteMailMessage = {
  kind: QuoteMailKind;
  locale: "sv" | "en";
  to: string;
  brand: {
    name: string;
    logoUrl?: string;
    accentColor?: string;
    phone?: string;
    email?: string;
  };
  quote: {
    contactName: string;
    orderReference: number;
    orderTitle?: string;
    version: number;
    /** e.g. "10 Dec 2026, 23:59", in the organization's zone. */
    validUntilLabel: string;
    /** e.g. "12 500,00 kr" incl. VAT. */
    totalLabel: string;
  };
  quoteUrl: string;
};

/** The mail port core needs; core cannot depend on `@bibi/mail` (like `ReservationMailer`). */
export type QuoteMailer = (message: QuoteMailMessage) => Promise<Result<unknown>>;

const port = globalThis as typeof globalThis & { __bibiQuoteMailer?: QuoteMailer };

/** Apps set it at startup: `setQuoteMailer({ mailer: sendQuoteMail })`. */
export function setQuoteMailer({ mailer }: { mailer: QuoteMailer | undefined }) {
  port.__bibiQuoteMailer = mailer;
}

/** The mailer, or undefined: mails are then skipped (logged), never a failed send. */
export function getQuoteMailer(): QuoteMailer | undefined {
  return port.__bibiQuoteMailer;
}
