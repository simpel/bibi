import type { Result } from "@bibi/core";
import type { SentMail } from "./schema";
import { sendMail } from "./send-mail";
import { type QuoteMailInput, renderQuoteEmail } from "./templates/quote";

export type SendQuoteMailInput = QuoteMailInput;

/** Renders a quote mail (link or reminder) and sends it through `sendMail` (logged as `quote.<kind>`). */
export async function sendQuoteMail({
  to,
  ...input
}: SendQuoteMailInput): Promise<Result<SentMail>> {
  const { subject, html, text } = renderQuoteEmail(input);
  return sendMail({
    kind: `quote.${input.kind}`,
    to,
    subject,
    html,
    text,
    ...(input.brand.email ? { replyTo: input.brand.email } : {}),
  });
}
