import type { AiModel } from "@bibi/core/schemas";
import { SelectGroup, SelectItem, SelectLabel } from "@bibi/ui";
import { groupByProvider } from "./model-options";

export type ModelSelectItemsProps = { models: readonly AiModel[] };

/** Possible models grouped by provider. */
export function ModelSelectItems({ models }: ModelSelectItemsProps) {
  return groupByProvider({ models }).map(({ provider, models: entries }) => (
    <SelectGroup key={provider}>
      <SelectLabel>{provider}</SelectLabel>
      {entries.map((model) => (
        <SelectItem key={model.id} value={model.id}>
          <span className="truncate">{model.name}</span>
        </SelectItem>
      ))}
    </SelectGroup>
  ));
}
