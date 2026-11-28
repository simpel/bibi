import type { FollowUpInput } from "../../operations/types";
import { notify } from "./notify";
import { orderFacts, orderPeople } from "./order-people";

type AnyFollowUp = FollowUpInput<unknown, unknown>;

const EXCERPT = 140;

/**
 * `quote.publicAccept|publicRequestChanges|publicDecline`: everyone who answers for or follows
 * the order hears how the customer answered (ADR 0124), with the start of their message.
 */
export async function notifyQuoteAnswered({ input, context }: AnyFollowUp) {
  const token = (input as { token?: unknown }).token;
  if (typeof token !== "string") return;
  const quote = await context.db.quote.findFirst({
    where: { publicToken: token },
    select: { orderId: true, version: true, quoteStatus: true, customerMessage: true },
  });
  if (!quote) return;
  const { orderId } = quote;
  const [facts, userIds] = await Promise.all([
    orderFacts({ context, orderId }),
    orderPeople({ context, orderId }),
  ]);
  if (!facts) return;
  const data = {
    ...facts,
    quoteVersion: quote.version,
    quoteStatus: quote.quoteStatus,
    ...(quote.customerMessage ? { excerpt: quote.customerMessage.slice(0, EXCERPT) } : {}),
  };
  await notify({ context, kind: "QUOTE_ANSWERED", userIds, orderId, data });
}
