import { mcpTool } from "../../tools/meta";

export const setupChecklistMcpTools = [
  mcpTool({ operation: "setupChecklist.get" }),
  mcpTool({ operation: "setupChecklist.markStep", idempotent: true }),
  mcpTool({ operation: "setupChecklist.setHidden", idempotent: true }),
];
