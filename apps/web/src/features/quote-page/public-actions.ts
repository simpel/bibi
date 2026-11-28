"use server";

import {
  acceptPublicQuote,
  declinePublicQuote,
  type Result,
  requestPublicQuoteChanges,
} from "@bibi/core";
import {
  PublicQuoteAcceptInputSchema,
  PublicQuoteDeclineInputSchema,
  PublicQuoteRequestChangesInputSchema,
} from "@bibi/core/schemas";
import type { ZodType } from "zod";
import type { ActionResult } from "@/lib/action-result";
import { toActionResult } from "@/server/to-action-result";
import { runQuoteCustomerOperation } from "./server/run-quote-customer-operation";

export type AcceptPublicQuoteActionInput = {
  token: string;
  name: string;
  acceptTerms: boolean;
  chosenLineIds: string[];
};
export type RequestPublicQuoteChangesActionInput = { token: string; message: string };
export type DeclinePublicQuoteActionInput = { token: string; reason?: string };

const invalid: ActionResult<true> = {
  ok: false,
  error: { code: "VALIDATION", message: "Invalid input", issues: [] },
};

const done = <T>({ result }: { result: Result<T> }): ActionResult<true> =>
  toActionResult({ result: result.ok ? { ok: true, value: true as const } : result });

type ParseInput = { schema: ZodType; input: unknown };

/** Every public action checks its input at the boundary, whatever the client sent. */
const isValid = ({ schema, input }: ParseInput) => schema.safeParse(input).success;

/** `/quote/<token>`: the customer accepts with a typed name, the terms and one pick per group. */
export async function acceptPublicQuoteAction({
  token,
  name,
  acceptTerms,
  chosenLineIds,
}: AcceptPublicQuoteActionInput): Promise<ActionResult<true>> {
  const parsed = PublicQuoteAcceptInputSchema.safeParse({
    token,
    name,
    acceptTerms,
    chosenLineIds,
  });
  if (!parsed.success) return invalid;
  const result = await runQuoteCustomerOperation({
    token: parsed.data.token,
    operation: acceptPublicQuote,
    input: parsed.data,
  });
  return done({ result });
}

/** `/quote/<token>`: the customer asks for changes; the version is final, staff reply with a new one. */
export async function requestPublicQuoteChangesAction({
  token,
  message,
}: RequestPublicQuoteChangesActionInput): Promise<ActionResult<true>> {
  const input = { token, message };
  if (!isValid({ schema: PublicQuoteRequestChangesInputSchema, input })) return invalid;
  const result = await runQuoteCustomerOperation({
    token,
    operation: requestPublicQuoteChanges,
    input,
  });
  return done({ result });
}

/** `/quote/<token>`: the customer declines, with a reason if they give one. */
export async function declinePublicQuoteAction({
  token,
  reason,
}: DeclinePublicQuoteActionInput): Promise<ActionResult<true>> {
  const input = { token, reason };
  if (!isValid({ schema: PublicQuoteDeclineInputSchema, input })) return invalid;
  const result = await runQuoteCustomerOperation({
    token,
    operation: declinePublicQuote,
    input,
  });
  return done({ result });
}
