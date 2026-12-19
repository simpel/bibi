import { ok } from "../../errors/result";
import { defineOperation } from "../../operations/define-operation";
import {
  InvoiceRetryCreditsInputSchema,
  type InvoiceRetryCreditsOutput,
  InvoiceRetryCreditsOutputSchema,
} from "./credit-schema";
import { countDueCredits, resolveDueCredits } from "./retry-credits";

/**
 * The credit retry (ADR 0100, 0106), run by the worker's `payment.refundRetry` job per
 * organization as SYSTEM after the refunds: every credit note and deposit credit left unconfirmed
 * for 15 minutes is read at its provider and settled, or sent again when the provider never got
 * it. The provider calls run after the commit. SYSTEM only (the worker); not registered on any
 * surface.
 */
export const retryCredits = defineOperation({
  name: "invoice.retryCredits",
  kind: "command",
  description: "Resolve credits left unconfirmed at the accounting system (worker only).",
  input: InvoiceRetryCreditsInputSchema,
  output: InvoiceRetryCreditsOutputSchema,
  permission: "payment:write",
  systemOnly: true,
  approval: false,
  aiAllowed: false,
  handler: async ({ context }) => {
    const due = await countDueCredits({ context });
    return ok({ value: { due, issued: 0, failed: 0, waiting: 0 } });
  },
  external: async ({ output, context }) => {
    const outcome = await resolveDueCredits({ context });
    const value: InvoiceRetryCreditsOutput = { ...output, ...outcome };
    return ok({ value });
  },
});
