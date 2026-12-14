import type { RowData } from "@tanstack/react-table";
import type { ReactNode } from "react";

declare module "@tanstack/react-table" {
  interface ColumnMeta<TData extends RowData, TValue> {
    /** Explains the column in a hover card behind a help icon in its header. */
    help?: ReactNode;
    /** Where the header sits: right for amounts (`numberColumn`). */
    align?: "left" | "right";
    /** The column's zone (`createTableColumns`): where it goes in a phone row. */
    zone?: DataTableZone;
    /** The column's plain title when its `header` is a render function. */
    title?: string;
  }
}

/** The canonical column zones (ADR 0040); a phone row is laid out from them. */
export type DataTableZone =
  | "select"
  | "primary"
  | "relations"
  | "status"
  | "dates"
  | "numbers"
  | "actions";

/**
 * `responsive` (default): stacked rows below 768px, a table from there. `table`: always a table,
 * scrolled sideways on phones (only for a table that genuinely needs its columns side by side,
 * such as a grid of values to compare). `rows`: always stacked rows (narrow panels, previews).
 */
export type DataTableLayout = "responsive" | "table" | "rows";

export type DataTablePaginationState = { pageIndex: number; pageSize: number };

/** Pagination footer texts. */
export type DataTableLabels = {
  rowsPerPage: string;
  pageOf: (page: number, pageCount: number) => string;
  first: string;
  previous: string;
  next: string;
  last: string;
  total: (count: number) => string;
};

/** Texts for sorting, column reordering and selection. `@bibi/ui` has no i18n, so apps pass them. */
export type DataTableTextLabels = {
  sortAscending: string;
  sortDescending: string;
  clearSort: string;
  /** Accessible name of a column's help icon. */
  columnHelp: (column: string) => string;
  /** Accessible name of a column's drag handle. */
  dragColumn: (column: string) => string;
  /** Screen reader instructions read when a drag handle gets focus. */
  dragInstructions: string;
  columnPickedUp: (column: string) => string;
  columnMoved: (column: string, position: number, total: number) => string;
  columnDropped: (column: string, position: number, total: number) => string;
  selectAll: string;
  selectRow: string;
  selected: (count: number) => string;
  /** The sort control above stacked phone rows, which have no header to click. */
  sortBy: string;
};
