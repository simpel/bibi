import { mcpTool, text } from "../../tools/meta";

export const quoteMcpTools = [
  mcpTool({ operation: "quote.list" }),
  mcpTool({ operation: "quote.get" }),
  mcpTool({ operation: "quote.link" }),
  mcpTool({
    operation: "quote.create",
    summary: ({ input }) =>
      `Create a quote of the lines of order ${text({ value: input.orderId })}`,
  }),
  mcpTool({
    operation: "quote.update",
    idempotent: true,
    summary: ({ input }) =>
      `Update draft quote ${text({ value: input.id })}: ${Object.keys(input)
        .filter((key) => key !== "id")
        .join(", ")}`,
  }),
  mcpTool({
    operation: "quote.revise",
    summary: ({ input }) => `Make a new version of quote ${text({ value: input.id })}`,
  }),
  mcpTool({
    operation: "quote.send",
    summary: ({ input }) =>
      `Send quote ${text({ value: input.id })}, freezing the order's priced lines` +
      (input.notify === false ? ", without emailing the customer" : " and emailing the customer"),
  }),
  mcpTool({
    operation: "quote.accept",
    summary: ({ input }) => `Record that quote ${text({ value: input.id })} was accepted`,
  }),
  mcpTool({
    operation: "quote.decline",
    summary: ({ input }) => `Record that quote ${text({ value: input.id })} was declined`,
  }),
  mcpTool({
    operation: "quote.reopen",
    summary: ({ input }) =>
      `Set quote ${text({ value: input.id })} as the current version again, restoring the order to it`,
  }),
  mcpTool({
    operation: "quote.expire",
    summary: ({ input }) => `Expire quote ${text({ value: input.id })}`,
  }),
];
