/**
 * What the send dialog and the validity form need beyond the quote (ADR 0124): where the link
 * goes and how long a quote is valid by default.
 */
export type QuoteSendInfo = {
  /** The order's contact email; `null` = none, `undefined` = not known to the caller. */
  contactEmail: string | null | undefined;
  /** The organization's `quoteValidityDays`; `null` when it could not be read. */
  validityDays: number | null;
};
