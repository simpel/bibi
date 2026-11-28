import "server-only";
import { viewPublicQuote } from "@bibi/core";
import type { PublicQuoteDto } from "@bibi/core/schemas";
import { cache } from "react";
import { runQuoteCustomerOperation } from "./run-quote-customer-operation";

const loadCached = cache(async (token: string): Promise<PublicQuoteDto | null> => {
  const result = await runQuoteCustomerOperation({
    token,
    operation: viewPublicQuote,
    input: { token },
  });
  if (result.ok) return result.value;
  if (result.error.code === "NOT_FOUND") return null;
  throw result.error;
});

/**
 * Data access of the customer's quote page (ADR 0124): no session, the token is the credential.
 * `generateMetadata` and the page share one read per request. `null` for an unknown token.
 */
export function loadPublicQuote({ token }: { token: string }): Promise<PublicQuoteDto | null> {
  return loadCached(token);
}
