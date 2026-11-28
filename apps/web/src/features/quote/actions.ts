"use server";

import {
  acceptQuote,
  createQuote,
  declineQuote,
  expireQuote,
  getQuoteLink,
  type QuoteCreateInput,
  type QuoteDto,
  type QuoteIdInput,
  type QuoteUpdateInput,
  reopenQuote,
  reviseQuote,
  sendQuote,
  updateQuote,
} from "@bibi/core";
import type { QuoteSendInput } from "@bibi/core/schemas";
import type { ActionResult } from "@/lib/action-result";
import { runOperation } from "@/server/run-operation";
import { toActionResult } from "@/server/to-action-result";

export async function createQuoteAction({
  input,
}: {
  input: QuoteCreateInput;
}): Promise<ActionResult<QuoteDto>> {
  return toActionResult({ result: await runOperation({ operation: createQuote, input }) });
}

export async function updateQuoteAction({
  input,
}: {
  input: QuoteUpdateInput;
}): Promise<ActionResult<QuoteDto>> {
  return toActionResult({ result: await runOperation({ operation: updateQuote, input }) });
}

export async function reviseQuoteAction({ id }: QuoteIdInput): Promise<ActionResult<QuoteDto>> {
  return toActionResult({ result: await runOperation({ operation: reviseQuote, input: { id } }) });
}

/** Sends the quote (ADR 0124): `notify` false skips the email, the link is then shared by hand. */
export async function sendQuoteAction({
  id,
  notify,
}: QuoteSendInput): Promise<ActionResult<QuoteDto>> {
  return toActionResult({
    result: await runOperation({ operation: sendQuote, input: { id, notify } }),
  });
}

/** The customer's quote page link, for staff to copy (`quote:write`). */
export async function getQuoteLinkAction({
  id,
}: QuoteIdInput): Promise<ActionResult<{ url: string | null }>> {
  return toActionResult({ result: await runOperation({ operation: getQuoteLink, input: { id } }) });
}

export async function acceptQuoteAction({ id }: QuoteIdInput): Promise<ActionResult<QuoteDto>> {
  return toActionResult({ result: await runOperation({ operation: acceptQuote, input: { id } }) });
}

export async function declineQuoteAction({ id }: QuoteIdInput): Promise<ActionResult<QuoteDto>> {
  return toActionResult({ result: await runOperation({ operation: declineQuote, input: { id } }) });
}

export async function expireQuoteAction({ id }: QuoteIdInput): Promise<ActionResult<QuoteDto>> {
  return toActionResult({ result: await runOperation({ operation: expireQuote, input: { id } }) });
}

export async function reopenQuoteAction({ id }: QuoteIdInput): Promise<ActionResult<QuoteDto>> {
  return toActionResult({ result: await runOperation({ operation: reopenQuote, input: { id } }) });
}
