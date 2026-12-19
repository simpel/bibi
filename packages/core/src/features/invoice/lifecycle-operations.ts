import { ok, type Result } from "../../errors/result";
import { defineOperation } from "../../operations/define-operation";
import { conflict, notFound } from "../../shared/errors";
import { requireLedger } from "../payment/require-ledger";
import { fillBuyerReference } from "./buyer-reference";
import { raisedInProvider } from "./invoice-provider";
import { moveInvoice } from "./move-invoice";
import { type InvoiceDto, InvoiceIdInputSchema, InvoiceSchema } from "./schema";
import { syncWithProvider } from "./sync-operation";
import { invoiceFlags, loadInvoice } from "./to-invoice-dto";

export { moveInvoice };

export const sendInvoice = defineOperation({
  name: "invoice.send",
  kind: "command",
  description:
    "Mark a DRAFT invoice as SENT to the customer; it becomes what the order owes. It is " +
    "raised in the connected accounting system the INVOICE route names (ADR 0090, 0106): " +
    "created, booked and sent there, and its payments are mirrored back. Without a connected " +
    "accounting system it is a CONFLICT telling staff to connect one, and the invoice stays " +
    "DRAFT. Any other starting status is a CONFLICT. An invoice without a buyer's reference " +
    "takes the order's current one; a customer that requires one is a VALIDATION error " +
    "without it.",
  input: InvoiceIdInputSchema,
  output: InvoiceSchema,
  permission: "payment:write",
  handler: async ({ input: { id }, context }) => {
    const found = await context.db.invoice.findFirst({ where: { id }, select: { id: true } });
    if (!found) return notFound({ entity: "Invoice" });
    // Money needs the accounting system that issues it; none is a CONFLICT (ADR 0106).
    const ledger = await requireLedger({ context });
    if (!ledger.ok) return ledger;
    const referenced = await fillBuyerReference({ context, invoiceId: id });
    if (!referenced.ok) return referenced;
    const sent = await moveInvoice({ context, id, to: "SENT" });
    if (!sent.ok) return sent;
    const { provider, connection } = ledger.value;
    await context.db.invoice.update({
      where: { id },
      data: { provider, connectionId: connection.id },
    });
    const invoice = { ...sent.value, provider };
    return ok({ value: { ...invoice, ...invoiceFlags({ invoice }) } });
  },
  // The provider only after the commit (ADR 0058); a failure leaves it SENT without a document
  // number, and invoice.sync raises it again.
  external: ({ output, context }) =>
    raisedInProvider({ invoice: output })
      ? syncWithProvider({ context, invoice: output })
      : Promise.resolve(ok({ value: output })),
});

type VoidCheckInput = { invoice: InvoiceDto };

/**
 * A paid invoice, or one raised in the accounting system (which books it at once), is credited,
 * never voided (ADR 0100, 0106).
 */
function checkNotBooked({ invoice }: VoidCheckInput): Result<true> {
  const credit = "credit it instead (invoice.credit)";
  if (invoice.paidMinor !== 0) return conflict({ message: `It has been paid; ${credit}` });
  if (invoice.provider && invoice.providerReference) {
    return conflict({ message: `It is booked in ${invoice.provider}; ${credit}` });
  }
  return ok({ value: true });
}

export const voidInvoice = defineOperation({
  name: "invoice.void",
  kind: "command",
  description:
    "Void a DRAFT or SENT invoice: it is no longer owed and the order can be invoiced again. " +
    "Refused (CONFLICT) while a payment against it is PENDING, once anything is paid against " +
    "it, or once it is raised in the accounting system, which books it at once: credit it with " +
    "invoice.credit instead (ADR 0106).",
  input: InvoiceIdInputSchema,
  output: InvoiceSchema,
  permission: "payment:write",
  handler: async ({ input: { id }, context }) => {
    const before = await loadInvoice({ context, id });
    if (!before) return notFound({ entity: "Invoice" });
    const allowed = checkNotBooked({ invoice: before });
    if (!allowed.ok) return allowed;
    return moveInvoice({ context, id, to: "VOID" });
  },
});
