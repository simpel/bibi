import "server-only";
import { getContact, getOrder, getOrganizationProfile } from "@bibi/core";
import { cache } from "react";
import { runOperation } from "@/server/run-operation";
import type { QuoteSendInfo } from "./ui/quote-send-info";

const loadCached = cache(async (orderId: string): Promise<QuoteSendInfo> => {
  const [order, profile] = await Promise.all([
    runOperation({ operation: getOrder, input: { id: orderId } }),
    runOperation({ operation: getOrganizationProfile, input: {} }),
  ]);
  const validityDays = profile.ok ? profile.value.quoteValidityDays : null;
  if (!order.ok) return { contactEmail: undefined, validityDays };
  if (!order.value.contactId) return { contactEmail: null, validityDays };
  const contact = await runOperation({
    operation: getContact,
    input: { id: order.value.contactId },
  });
  return { contactEmail: contact.ok ? contact.value.email : undefined, validityDays };
});

/** The order's contact email and the quote validity, once per request. */
export function loadQuoteSendInfo({ orderId }: { orderId: string }): Promise<QuoteSendInfo> {
  return loadCached(orderId);
}
