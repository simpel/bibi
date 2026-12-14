"use client";

import { createContext, useContext } from "react";
import { useIsMobile } from "../sidebar/use-mobile";
import type { DataTableLayout } from "./data-table-types";

/** True inside stacked phone rows: row actions fold into their ⋯ menu. */
export const DataTableRowsContext = createContext(false);

/** Whether the cells around this component are drawn as stacked phone rows. */
export function useInDataTableRows(): boolean {
  return useContext(DataTableRowsContext);
}

/**
 * Whether the table draws stacked rows now. `responsive` follows the viewport (below 768px); the
 * server and the first paint draw the table, so desktop never flashes.
 */
export function useStackedRows({ layout = "responsive" }: { layout?: DataTableLayout }): boolean {
  const phone = useIsMobile();
  if (layout === "rows") return true;
  if (layout === "table") return false;
  return phone;
}
