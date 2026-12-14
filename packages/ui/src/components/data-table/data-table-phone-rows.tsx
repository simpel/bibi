import type { Row } from "@tanstack/react-table";
import type { DataTableBodyProps } from "./data-table-body";
import { DataTablePhoneRow } from "./data-table-phone-row";
import type { DataTableZone } from "./data-table-types";

export type DataTablePhoneRowsProps<TData> = Omit<DataTableBodyProps<TData>, "columnCount"> & {
  rows: Row<TData>[];
  zones: Readonly<Record<string, DataTableZone>>;
  titles: Readonly<Record<string, string>>;
};

/** The table's rows stacked for phones: title, one line of facts, relations muted. */
export function DataTablePhoneRows<TData>(props: DataTablePhoneRowsProps<TData>) {
  if (props.rows.length === 0) {
    return (
      <div
        data-slot="data-table-phone-rows"
        className="flex h-24 items-center justify-center px-4 text-center text-body-sm text-fg-muted"
      >
        {props.emptyText}
      </div>
    );
  }
  return (
    <div data-slot="data-table-phone-rows" className="flex flex-col">
      {props.rows.map((row) => (
        <DataTablePhoneRow
          key={row.id}
          row={row}
          zones={props.zones}
          titles={props.titles}
          selected={row.id === props.selectedRowId}
          onRowClick={props.onRowClick}
          menu={props.rowMenu}
          rowClassName={props.rowClassName}
          rowSurface={props.rowSurface}
        />
      ))}
    </div>
  );
}
