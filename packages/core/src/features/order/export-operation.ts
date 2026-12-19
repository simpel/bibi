import { ok } from "../../errors/result";
import { defineOperation } from "../../operations/define-operation";
import { notFound } from "../../shared/errors";
import { toExportFile } from "../../shared/export-file";
import { OrderExportInputSchema, OrderExportOutputSchema } from "./export-schema";
import { loadOrder } from "./to-order-dto";

/** Version of the exported document; bumped on every breaking change (ADR 0024). */
export const ORDER_EXPORT_SCHEMA_VERSION = 1;

export const exportOrder = defineOperation({
  name: "order.export",
  kind: "query",
  description:
    "Export an order for handover outside the system (ADR 0024) as a versioned json document: " +
    "the order with its own field values and its status. Returns the file name, media type " +
    "and content.",
  input: OrderExportInputSchema,
  output: OrderExportOutputSchema,
  permission: "order:write",
  handler: async ({ input, context }) => {
    const order = await loadOrder({ context, id: input.id });
    if (!order) return notFound({ entity: "Order" });
    const orderStatus = await context.db.orderStatus.findFirstOrThrow({
      where: { id: order.statusId, status: { in: ["ACTIVE", "ARCHIVED"] } },
      select: { id: true, name: true, closes: true },
    });
    const { inboundAddress: _address, ...exported } = order;
    const document = {
      schemaVersion: ORDER_EXPORT_SCHEMA_VERSION,
      order: exported,
      orderStatus,
    };
    const body = JSON.stringify(document, null, 2);
    const filename = `order-${order.reference}.json`;
    return ok({ value: toExportFile({ filename, mime: "application/json", body }) });
  },
});
