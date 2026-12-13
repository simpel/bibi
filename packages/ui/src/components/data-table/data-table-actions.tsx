import type { ColumnDef } from "@tanstack/react-table";
import type { ReactNode } from "react";
import { DATA_TABLE_ACTIONS_COLUMN_ID } from "./data-table-order";
import type { DataTableRowActionProps } from "./data-table-row-action";

export type { DataTableRowActionProps };

export type ActionsColumnInput<TData> = {
  label: string;
  /** One `DataTableRowActions` per row. */
  cell: (row: TData) => ReactNode;
};

/** The pinned far-right actions column: sticky to the visible right edge, not sortable or hideable. */
export function actionsColumn<TData>({
  label,
  cell,
}: ActionsColumnInput<TData>): ColumnDef<TData, unknown> {
  return {
    id: DATA_TABLE_ACTIONS_COLUMN_ID,
    enableSorting: false,
    enableHiding: false,
    size: 80,
    header: () => <span className="sr-only">{label}</span>,
    cell: ({ row }) => cell(row.original),
  };
}
