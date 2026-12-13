"use client";

import { cn } from "../../lib/cn";
import { Table } from "../table/table";
import { DataTableBody } from "./data-table-body";
import { DataTableDnd } from "./data-table-dnd";
import { DataTableFooter } from "./data-table-footer";
import { DataTableHeader } from "./data-table-header";
import { DataTableRowsContext, useStackedRows } from "./data-table-layout";
import { DataTablePagination } from "./data-table-pagination";
import { DataTablePhoneRows } from "./data-table-phone-rows";
import { DataTablePhoneSort } from "./data-table-phone-sort";
import type { DataTableProps } from "./data-table-props";
import { DataTableToolbar } from "./data-table-toolbar";
import { useDataTable } from "./use-data-table";

const DEFAULT_PAGE_SIZE_OPTIONS = [25, 50, 100];

export type { DataTableProps, DataTableServerPagination } from "./data-table-props";

/**
 * The one table of the app: TanStack with sorting on every column, drag-and-drop column order
 * (always on), optional multiselect with bulk actions and server pagination. On phones the rows
 * stack by column zone (`layout`).
 */
export function DataTable<TData, TValue>(props: DataTableProps<TData, TValue>) {
  const { pagination, textLabels } = props;
  const { table, order, setOrder, titles, zones } = useDataTable({ props });
  const stacked = useStackedRows({ layout: props.layout });
  const selected = table.getSelectedRowModel().rows.map((row) => row.original);
  return (
    <div data-slot="data-table" className={cn("@container flex flex-col", props.className)}>
      {props.bulkActions && selected.length > 0 ? (
        <DataTableToolbar selectedLabel={textLabels.selected(selected.length)}>
          {props.bulkActions(selected)}
        </DataTableToolbar>
      ) : null}
      <div className={props.flush ? "border-t" : "rounded-md border bg-card"}>
        {stacked ? (
          <DataTableRowsContext.Provider value={true}>
            <DataTablePhoneSort
              table={table}
              titles={titles}
              labels={textLabels}
              selectable={props.selectable ?? false}
            />
            <DataTablePhoneRows
              rows={table.getRowModel().rows}
              zones={zones}
              titles={titles}
              emptyText={props.emptyText}
              onRowClick={props.onRowClick}
              rowMenu={props.rowMenu}
              rowClassName={props.rowClassName}
              rowSurface={props.rowSurface}
              selectedRowId={props.selectedRowId}
            />
          </DataTableRowsContext.Provider>
        ) : (
          <DataTableDnd order={order} titles={titles} labels={textLabels} onOrderChange={setOrder}>
            <Table>
              <DataTableHeader
                groups={table.getHeaderGroups()}
                titles={titles}
                labels={textLabels}
              />
              <DataTableBody
                rows={table.getRowModel().rows}
                columnCount={table.getVisibleLeafColumns().length}
                emptyText={props.emptyText}
                onRowClick={props.onRowClick}
                rowMenu={props.rowMenu}
                rowClassName={props.rowClassName}
                rowSurface={props.rowSurface}
                selectedRowId={props.selectedRowId}
              />
              <DataTableFooter groups={table.getFooterGroups()} />
            </Table>
          </DataTableDnd>
        )}
      </div>
      {pagination ? (
        <DataTablePagination
          {...pagination}
          pageSizeOptions={pagination.pageSizeOptions ?? DEFAULT_PAGE_SIZE_OPTIONS}
        />
      ) : null}
    </div>
  );
}
