import { ok, type Result } from "../../errors/result";
import {
  importFloorElementKinds,
  listFloorElementKinds,
  updateFloorElementKind,
} from "../../features/floor-plan/kind-operations";
import type { ExecuteContext } from "../../operations/context";
import { execute } from "../../operations/execute";
import type { DemoConfig } from "./config-types";

export type SeedFurnitureInput = {
  context: ExecuteContext;
  config: Pick<DemoConfig, "furnitureNames">;
};

/**
 * The starter furniture library (ADR 0099), its kinds renamed into the organization's language
 * with `floorElementKind.update`; kind id by (new) name.
 */
export async function seedFurniture({
  context,
  config,
}: SeedFurnitureInput): Promise<Result<Map<string, string>>> {
  const template = { template: "conference-banquet" as const };
  const imported = await execute({ operation: importFloorElementKinds, input: template, context });
  if (!imported.ok) return imported;
  const listed = await execute({
    operation: listFloorElementKinds,
    input: { limit: 100 },
    context,
  });
  if (!listed.ok) return listed;
  const kinds = new Map<string, string>();
  for (const kind of listed.value.items) {
    const name = config.furnitureNames?.[kind.name];
    if (name) {
      const input = { id: kind.id, name };
      const renamed = await execute({ operation: updateFloorElementKind, input, context });
      if (!renamed.ok) return renamed;
    }
    kinds.set(name ?? kind.name, kind.id);
  }
  return ok({ value: kinds });
}
