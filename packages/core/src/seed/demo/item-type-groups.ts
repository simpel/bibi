import { err, ok, type Result } from "../../errors/result";
import { createItemTypeGroup } from "../../features/item-type-group/operations";
import type { ExecuteContext } from "../../operations/context";
import { execute } from "../../operations/execute";
import type { DemoConfig, DemoType } from "./config-types";

/** The groups the welcome flow creates (ADR 0101), in order. */
export const DEMO_TYPE_GROUPS = ["Spaces", "Food & drink", "Extras"] as const;

const SPACES = new Set(["Conference room", "Boat"]);
const FOOD = new Set(["Dish", "Drink", "Meal"]);

/** The group of a demo item type: its own, else rooms and spaces, food and drink, or extras. */
export const groupOfDemoType = ({ type }: { type: Pick<DemoType, "name" | "group"> }): string =>
  type.group ??
  (SPACES.has(type.name) ? "Spaces" : FOOD.has(type.name) ? "Food & drink" : "Extras");

/** The organization's group names in order: its own (in its language), else the welcome flow's. */
export const demoTypeGroups = ({ config }: { config: Pick<DemoConfig, "typeGroups"> }) =>
  config.typeGroups ?? DEMO_TYPE_GROUPS;

export type SeedItemTypeGroupsInput = {
  context: ExecuteContext;
  config: Pick<DemoConfig, "types" | "typeGroups">;
};

/** Creates the groups through `itemTypeGroup.create`; name to id, empty without item types. */
export async function seedItemTypeGroups({
  context,
  config,
}: SeedItemTypeGroupsInput): Promise<Result<Map<string, string>>> {
  const groups = new Map<string, string>();
  if (!config.types.some((type) => type.base === "ITEM")) return ok({ value: groups });
  for (const name of demoTypeGroups({ config })) {
    const created = await execute({ operation: createItemTypeGroup, input: { name }, context });
    if (!created.ok) return err({ error: created.error });
    groups.set(name, created.value.id);
  }
  return ok({ value: groups });
}
