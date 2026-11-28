import { type Db, getDb } from "@bibi/db";
import { AppError } from "../../errors/app-error";
import { err, type Result } from "../../errors/result";
import { createSystemContext } from "../../operations/context";
import { execute } from "../../operations/execute";
import type { AnyOperation } from "../../operations/types";
import { notFound } from "../../shared/errors";
import { PublicTokenSchema } from "../payment/public-token";

/**
 * What the customer's request may do once the token pinned its organization (ADR 0124): read and
 * answer the quote, which may pick options (program) and move the order (order).
 */
const CUSTOMER_PERMISSIONS = {
  quote: ["read", "write"],
  order: ["read", "write"],
  program: ["read", "write"],
  item: ["read"],
  configuration: ["read"],
} as const;

export type RunQuoteCustomerInput<I extends { token: string }> = {
  operation: AnyOperation;
  input: I;
  db?: Db;
};

/** Only the quote page's own operations run with the customer's permissions. */
const CUSTOMER_OPERATIONS: ReadonlySet<string> = new Set([
  "quote.publicView",
  "quote.publicAccept",
  "quote.publicRequestChanges",
  "quote.publicDecline",
]);

/** The organization of a quote by its page token (the one cross-organization read). */
async function organizationOfQuoteToken({ token, db }: { token: string; db: Db }) {
  if (!PublicTokenSchema.safeParse(token).success) return null;
  const row = await db.quote.findUnique({
    where: { publicToken: token },
    select: { organizationId: true },
  });
  return row?.organizationId ?? null;
}

/**
 * Runs a quote page operation (ADR 0124) as SYSTEM in the token's organization with the
 * customer's permissions. An unknown token is the same NOT_FOUND as a missing quote.
 */
export async function runQuoteCustomer<I extends { token: string }>({
  operation,
  input,
  db = getDb(),
}: RunQuoteCustomerInput<I>): Promise<Result<unknown>> {
  if (!CUSTOMER_OPERATIONS.has(operation.name)) {
    const error = new AppError({ code: "FORBIDDEN", message: "Not a quote page operation" });
    return err({ error });
  }
  const organizationId = await organizationOfQuoteToken({ token: input.token, db });
  if (!organizationId) return notFound({ entity: "Quote" });
  const permissions = Object.fromEntries(
    Object.entries(CUSTOMER_PERMISSIONS).map(([k, v]) => [k, [...v]]),
  );
  const context = createSystemContext({ organizationId, permissions, db });
  return execute({ operation, input, context });
}
