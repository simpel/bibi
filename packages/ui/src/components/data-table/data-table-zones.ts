import type { ColumnDef } from "@tanstack/react-table";
import { columnIdOf } from "./data-table-columns";
import { DATA_TABLE_ACTIONS_COLUMN_ID, DATA_TABLE_SELECT_COLUMN_ID } from "./data-table-order";
import type { DataTableZone } from "./data-table-types";

export type TagZoneInput<TData> = { columns: ColumnDef<TData>[]; zone: DataTableZone };

/** The columns with their zone in `meta`, so a phone row knows where each one goes. */
export function tagZone<TData>({ columns, zone }: TagZoneInput<TData>): ColumnDef<TData>[] {
  return columns.map((column) => ({ ...column, meta: { ...column.meta, zone } }));
}

const pinnedZone = ({ id }: { id: string }): DataTableZone | undefined => {
  if (id === DATA_TABLE_SELECT_COLUMN_ID) return "select";
  if (id === DATA_TABLE_ACTIONS_COLUMN_ID) return "actions";
  return undefined;
};

/**
 * Every column's zone by id. A zone comes from `createTableColumns` or the column helpers
 * (`statusColumn`, `dateColumn`, `numberColumn`); a table assembled by hand gets its first
 * untagged column as the primary and the other untagged ones as relations.
 */
export function columnZones<TData, TValue>({
  columns,
}: {
  columns: ColumnDef<TData, TValue>[];
}): Record<string, DataTableZone> {
  const zones: Record<string, DataTableZone> = {};
  const untagged: string[] = [];
  for (const column of columns) {
    const id = columnIdOf({ column });
    const zone = pinnedZone({ id }) ?? column.meta?.zone;
    if (zone) zones[id] = zone;
    else untagged.push(id);
  }
  const hasPrimary = Object.values(zones).includes("primary");
  untagged.forEach((id, index) => {
    zones[id] = index === 0 && !hasPrimary ? "primary" : "relations";
  });
  return zones;
}
