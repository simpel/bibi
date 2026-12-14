import type { Table } from "@tanstack/react-table";
import { ArrowDownIcon, ArrowUpIcon } from "lucide-react";
import { Button } from "../button/button";
import { Checkbox } from "../checkbox/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../select/select";
import type { DataTableTextLabels } from "./data-table-types";

export type DataTablePhoneSortProps<TData> = {
  table: Table<TData>;
  titles: Readonly<Record<string, string>>;
  labels: DataTableTextLabels;
  selectable: boolean;
};

/**
 * Above stacked phone rows, which have no header: select all (when selectable) and the sort,
 * a column picker plus a direction toggle. Renders nothing when neither applies.
 */
export function DataTablePhoneSort<TData>({
  table,
  titles,
  labels,
  selectable,
}: DataTablePhoneSortProps<TData>) {
  const sortable = table.getAllLeafColumns().filter((column) => column.getCanSort());
  const rows = table.getRowModel().rows;
  const showSelect = selectable && rows.some((row) => row.getCanSelect());
  if (sortable.length === 0 && !showSelect) return null;
  const [current] = table.getState().sorting;
  const desc = current?.desc ?? false;
  // A server default sort (e.g. by reference) may not be a column: the picker then shows its label.
  const shown = sortable.some((column) => column.id === current?.id) ? current?.id : undefined;
  return (
    <div
      data-slot="data-table-phone-sort"
      className="flex items-center gap-2 border-border-subtle border-b px-4 py-2"
    >
      {showSelect ? (
        <Checkbox
          aria-label={labels.selectAll}
          checked={
            table.getIsAllPageRowsSelected()
              ? true
              : table.getIsSomePageRowsSelected()
                ? "indeterminate"
                : false
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(value === true)}
        />
      ) : null}
      {sortable.length > 0 ? (
        <div className="ml-auto flex min-w-0 items-center gap-2">
          <Select value={shown ?? ""} onValueChange={(id) => table.setSorting([{ id, desc }])}>
            <SelectTrigger aria-label={labels.sortBy} className="h-11 w-auto min-w-32">
              <SelectValue placeholder={labels.sortBy} />
            </SelectTrigger>
            <SelectContent align="end">
              {sortable.map((column) => (
                <SelectItem key={column.id} value={column.id}>
                  {titles[column.id] ?? column.id}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="icon"
            className="size-11 shrink-0"
            aria-label={desc ? labels.sortAscending : labels.sortDescending}
            disabled={!current}
            onClick={() => current && table.setSorting([{ id: current.id, desc: !desc }])}
          >
            {desc ? <ArrowDownIcon aria-hidden /> : <ArrowUpIcon aria-hidden />}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
