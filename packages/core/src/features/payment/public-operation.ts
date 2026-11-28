import { ok } from "../../errors/result";
import { defineOperation } from "../../operations/define-operation";
import { notFound } from "../../shared/errors";
import { loadBrand, toPublicBrand } from "../organization-profile/brand";
import { routedMethods } from "./payment-preconditions";
import { publicDocument } from "./public-document";
import { PublicPaymentInputSchema, PublicPaymentSchema } from "./schema";
import { PAYMENT_INCLUDE, toPaymentDto } from "./to-payment-dto";

/**
 * What the public payment page `/pay/<token>` shows (ADR 0028). Called by the web page as SYSTEM
 * after `getPublicPayment` pinned the organization from the token. Deliberately not part of
 * `createCoreOperations` (the customer has no session and no user, AI or API surface may read
 * payments by token), so it has no adapters. Returns no personal data; the lines and totals are
 * those of the quote or invoice the payment settles, as the customer received it.
 */
export const getPublicPaymentOperation = defineOperation({
  name: "payment.getPublic",
  kind: "query",
  description: "Read a payment by its public token for the customer's payment page.",
  input: PublicPaymentInputSchema,
  output: PublicPaymentSchema,
  permission: "payment:read",
  approval: false,
  handler: async ({ input, context }) => {
    const row = await context.db.payment.findFirst({
      where: { publicToken: input.token },
      include: PAYMENT_INCLUDE,
    });
    if (!row) return notFound({ entity: "Payment" });
    const payment = toPaymentDto({ row });
    const order = await context.db.order.findFirst({
      where: { id: payment.orderId },
      select: { reference: true },
    });
    const brand = await loadBrand({ context });
    if (!order) return notFound({ entity: "Payment" });
    const document = await publicDocument({ context, payment: row });
    // A payment has no expiry of its own: an attempt that lapsed (Swish in minutes, a card
    // checkout in a day) only ends that attempt, and the next click starts a fresh one.
    const staleLink = Boolean(payment.expiresAt && payment.expiresAt <= new Date());
    const routes = await routedMethods({ context });
    const open = payment.status === "PENDING";
    const methods = open && routes.ok ? routes.value.map((route) => route.method) : [];
    return ok({
      value: {
        organizationName: brand.organizationName,
        brand: toPublicBrand({ brand, organizationId: context.organizationId }),
        orderReference: order.reference,
        method: payment.method,
        methods,
        status: payment.status,
        amountMinor: payment.amountMinor,
        currency: payment.currency,
        paymentUrl: open && !staleLink ? payment.paymentUrl : null,
        expiresAt: payment.expiresAt,
        paidAt: payment.paidAt,
        ...document,
      },
    });
  },
});
