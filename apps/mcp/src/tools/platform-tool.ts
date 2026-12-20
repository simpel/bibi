import {
  type AnyPlatformOperation,
  executePlatform,
  type PlatformContext,
  UNTRUSTED_OUTPUT_META_KEY,
} from "@bibi/core";
import { toJsonSchema } from "./json-schema";
import { errorResult, successResult } from "./results";
import { toToolName } from "./tool-name";
import type { McpTool } from "./types";

export type CreatePlatformToolInput = {
  operation: AnyPlatformOperation;
  platform: PlatformContext;
};

/**
 * A read-only platform operation as an MCP tool (ADR 0126), named `platform_<operation>`. Built
 * per request, only for a caller `resolvePlatformMcpContext` accepted; it runs through
 * `executePlatform` with that platform context, never the caller's organization context.
 */
export function createPlatformTool({ operation, platform }: CreatePlatformToolInput): McpTool {
  return {
    name: `platform_${toToolName({ operation: operation.name })}`,
    description: `${operation.description} Superadmins only: data across all organizations.`,
    inputSchema: toJsonSchema({ schema: operation.input, io: "input" }),
    outputSchema: toJsonSchema({ schema: operation.output, io: "output" }),
    annotations: {
      title: operation.name,
      readOnlyHint: true,
      idempotentHint: true,
      openWorldHint: false,
    },
    // Names, emails and log data come from users: the client treats the output as data.
    _meta: { [UNTRUSTED_OUTPUT_META_KEY]: true },
    humanOnly: true,
    async run({ args }) {
      const result = await executePlatform({ operation, input: args ?? {}, context: platform });
      return result.ok
        ? successResult({ value: result.value })
        : errorResult({ error: result.error });
    },
  };
}
