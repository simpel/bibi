import "server-only";
import { listCompatibleModels } from "@bibi/ai";
import { createPlatformOperations, type PlatformOperations } from "@bibi/core";

// Module-level (not globalThis): rebuilt when this module reloads, so dev never runs stale ops.
let operations: PlatformOperations | undefined;

/**
 * Platform operations (ADR 0015). Model lists are the OpenAI models in `AI_MODELS` (`@bibi/ai`),
 * filtered to what each AI feature can use. Web-only.
 */
export function platformOperations(): PlatformOperations {
  operations ??= createPlatformOperations({ listCompatibleModels });
  return operations;
}
