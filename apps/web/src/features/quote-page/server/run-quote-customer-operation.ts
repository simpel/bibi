import "server-only";
import { type AnyOperation, type Operation, type Result, runQuoteCustomer } from "@bibi/core";
import { runWithLogContext } from "@bibi/logger";
import type { z } from "zod";
import { ensureOperations } from "@/server/operations";
import { webLogContext } from "@/server/request-log-context";

export type RunQuoteCustomerOperationInput<I extends z.ZodType, O extends z.ZodType> = {
  token: string;
  operation: Operation<I, O>;
  input: z.input<I>;
};

/**
 * The quote page's one path into core (ADR 0124): no session, the token pins the organization
 * and core runs the public quote operation as SYSTEM with the customer's permissions. The
 * request context is opened here, as for the payment page (ADR 0014).
 */
export async function runQuoteCustomerOperation<I extends z.ZodType, O extends z.ZodType>({
  token,
  operation,
  input,
}: RunQuoteCustomerOperationInput<I, O>): Promise<Result<z.output<O>>> {
  const context = await webLogContext();
  // Installs the mailers and the file store the answers reach through core.
  ensureOperations();
  return runWithLogContext({
    context,
    fn: async () => {
      const result = await runQuoteCustomer({
        operation: operation as unknown as AnyOperation,
        input: { ...(input as object), token },
      });
      return result as Result<z.output<O>>;
    },
  });
}
