import { afterEach, describe, expect, it } from "vitest";
import {
  createInvoice,
  createPayment,
  disconnectIntegration,
  type ExecuteContext,
  execute,
  getInvoice,
  getOrderBalance,
  grantAll,
  resetProviderAdapters,
  sendInvoice,
  updateLine,
  updatePaymentSettings,
  voidInvoice,
} from "../src/index";
import { errorCode, testContext, unwrap } from "./helpers";
import { makeInvoiceable, markSucceeded, moneySetup } from "./receivable-helpers";

afterEach(() => {
  resetProviderAdapters();
});

type Ctx = { context: ExecuteContext };

async function invoiceable() {
  const setup = await moneySetup();
  await makeInvoiceable({ context: setup.context, statusId: setup.order.statusId });
  return setup;
}

const create = ({ context, orderId }: Ctx & { orderId: string }) =>
  execute({ operation: createInvoice, input: { orderId }, context });

describe("an invoice is a frozen receivable of the order's lines (ADR 0052, 0057)", () => {
  it("needs an invoiceable status", async () => {
    const { context, order } = await moneySetup();
    expect(errorCode({ result: await create({ context, orderId: order.id }) })).toBe("CONFLICT");
  });

  it("freezes the lines, leaves the number to the accounting system and allows one open invoice per order", async () => {
    const { context, order } = await invoiceable();
    const invoice = unwrap({ result: await create({ context, orderId: order.id }) });
    // Bibi numbers nothing (ADR 0106): the accounting system does when it raises it.
    expect(invoice).toMatchObject({
      documentNumber: null,
      status: "DRAFT",
      totalInclVatMinor: 560_000,
      progress: "OPEN",
    });
    expect(invoice.lines).toHaveLength(1);
    expect(invoice.dueDate).toBeInstanceOf(Date);
    const [line] = invoice.lines;
    const input = { id: line?.lineId ?? "", quantity: 5 };
    unwrap({ result: await execute({ operation: updateLine, input, context }) });
    const read = unwrap({
      result: await execute({ operation: getInvoice, input: { id: invoice.id }, context }),
    });
    expect(read.lines).toEqual(invoice.lines);
    expect(errorCode({ result: await create({ context, orderId: order.id }) })).toBe("CONFLICT");
    unwrap({
      result: await execute({ operation: voidInvoice, input: { id: invoice.id }, context }),
    });
    const next = unwrap({ result: await create({ context, orderId: order.id }) });
    expect(next).toMatchObject({ documentNumber: null, totalInclVatMinor: 140_000 });
  });

  it("is billed once sent, settled by payments and not voided while paid", async () => {
    const { context, order } = await invoiceable();
    const invoice = unwrap({ result: await create({ context, orderId: order.id }) });
    const pay = { invoiceId: invoice.id, method: "CARD" as const };
    const early = await execute({ operation: createPayment, input: pay, context });
    expect(errorCode({ result: early })).toBe("CONFLICT");
    unwrap({
      result: await execute({ operation: sendInvoice, input: { id: invoice.id }, context }),
    });
    const payment = unwrap({
      result: await execute({ operation: createPayment, input: pay, context }),
    });
    expect(payment.amountMinor).toBe(560_000);
    await markSucceeded({ context, paymentId: payment.id });
    const input = { orderId: order.id };
    const balance = unwrap({
      result: await execute({ operation: getOrderBalance, input, context }),
    });
    expect(balance).toMatchObject({ billedFrom: "INVOICE", billedMinor: 560_000, balanceMinor: 0 });
    const blocked = await execute({ operation: voidInvoice, input: { id: invoice.id }, context });
    expect(errorCode({ result: blocked })).toBe("CONFLICT");
  });

  it("keeps its send date when it is voided before the accounting system raised it (ADR 0077)", async () => {
    const { context, order, ledger } = await invoiceable();
    const invoice = unwrap({ result: await create({ context, orderId: order.id }) });
    const input = { id: invoice.id };
    // Raising it failed, so nothing is booked yet and it can still be voided (ADR 0106).
    ledger?.failing.add("issue");
    await execute({ operation: sendInvoice, input, context });
    const sent = await context.db.invoice.findUniqueOrThrow({ where: input });
    unwrap({ result: await execute({ operation: voidInvoice, input, context }) });
    const voided = await context.db.invoice.findUniqueOrThrow({ where: input });
    expect(sent.sentAt).toBeInstanceOf(Date);
    expect(voided.sentAt).toEqual(sent.sentAt);
    expect(voided.voidedAt).toEqual(voided.statusChangedAt);
  });

  it("is not sent without a connected accounting system (ADR 0106)", async () => {
    const { context, order } = await invoiceable();
    const invoice = unwrap({ result: await create({ context, orderId: order.id }) });
    const input = { provider: "VISMA" as const };
    unwrap({ result: await execute({ operation: disconnectIntegration, input, context }) });
    // No INVOICE route left either: nothing would take the invoice.
    const routes = { routes: [{ method: "INVOICE" as const, provider: null }] };
    unwrap({ result: await execute({ operation: updatePaymentSettings, input: routes, context }) });
    const sent = await execute({ operation: sendInvoice, input: { id: invoice.id }, context });
    expect(errorCode({ result: sent })).toBe("CONFLICT");
    expect(sent.ok ? "" : sent.error.message).toContain("accounting system");
    const kept = await context.db.invoice.findUniqueOrThrow({ where: { id: invoice.id } });
    expect(kept).toMatchObject({ status: "DRAFT", provider: null, sentAt: null });
  });

  it("needs program:read to copy the lines and stays in its organization", async () => {
    const { context, order } = await invoiceable();
    const permissions = { ...grantAll({}), program: [] };
    const blind = testContext({ organizationId: context.organizationId, permissions });
    expect(errorCode({ result: await create({ context: blind, orderId: order.id }) })).toBe(
      "FORBIDDEN",
    );
    const invoice = unwrap({ result: await create({ context, orderId: order.id }) });
    const stranger = testContext();
    const get = await execute({
      operation: getInvoice,
      input: { id: invoice.id },
      context: stranger,
    });
    expect(errorCode({ result: get })).toBe("NOT_FOUND");
    const theirs = await create({ context: stranger, orderId: order.id });
    expect(errorCode({ result: theirs })).toBe("NOT_FOUND");
    const send = await execute({
      operation: sendInvoice,
      input: { id: invoice.id },
      context: stranger,
    });
    expect(errorCode({ result: send })).toBe("NOT_FOUND");
  });
});
