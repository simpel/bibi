import type { ColumnDef } from "@tanstack/react-table";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { ColorSwatch } from "../color-swatch/color-swatch";
import { tagZone } from "./data-table-zones";

export type StatusBadgeProps = {
  label: ReactNode;
  color?: string | null;
  /** @deprecated States are never badges; ignored. */
  tinted?: boolean;
  className?: string;
};

/**
 * A status or state, shown standalone: its colour dot and its name in sans, no badge frame.
 * Badges are for counts and attention, never for a state (design-system decision). Used across
 * tables, cards, facts and hover popovers.
 */
export function StatusBadge({ label, color, className }: StatusBadgeProps) {
  return (
    <span
      data-slot="status-badge"
      className={cn(
        "inline-flex min-w-0 items-center gap-1.5 font-medium font-sans text-body-sm text-fg tracking-normal",
        className,
      )}
    >
      <ColorSwatch color={color ?? "var(--muted-foreground)"} />
      <span className="truncate">{label}</span>
    </span>
  );
}

export type StatusColumnValue = {
  label: string;
  color?: string | null;
};

export type StatusColumnInput<TData> = {
  id?: string;
  header: string;
  getStatus: (row: TData) => StatusColumnValue | null | undefined;
  enableSorting?: boolean;
};

/**
 * Canonical Status / State column (Zone 4). Renders `StatusBadge` and sorts by label.
 */
export function statusColumn<TData>({
  id = "status",
  header,
  getStatus,
  enableSorting,
}: StatusColumnInput<TData>): ColumnDef<TData> {
  return {
    id,
    header,
    meta: { zone: "status" },
    ...(enableSorting !== undefined ? { enableSorting } : {}),
    accessorFn: (row) => getStatus(row)?.label ?? "",
    cell: ({ row }) => {
      const status = getStatus(row.original);
      return status ? <StatusBadge label={status.label} color={status.color} /> : "–";
    },
  };
}

export type DateColumnInput<TData> = {
  id: string;
  header: string;
  getSortValue?: (row: TData) => number | string;
  cell: (row: TData) => ReactNode;
  enableSorting?: boolean;
};

/**
 * Canonical Date / Time column (Zone 5). Enforces `whitespace-nowrap tabular-nums`.
 */
export function dateColumn<TData>({
  id,
  header,
  getSortValue,
  cell,
  enableSorting,
}: DateColumnInput<TData>): ColumnDef<TData> {
  return {
    id,
    header,
    meta: { zone: "dates" },
    ...(enableSorting !== undefined ? { enableSorting } : {}),
    ...(getSortValue ? { accessorFn: getSortValue } : {}),
    cell: ({ row }) => <span className="whitespace-nowrap tabular-nums">{cell(row.original)}</span>,
  };
}

export type NumberColumnInput<TData> = {
  id: string;
  header: string;
  getValue: (row: TData) => number | string;
  cell?: (row: TData) => ReactNode;
  align?: "left" | "right";
  enableSorting?: boolean;
  /** Explains the column in a hover card behind a help icon in the header. */
  help?: ReactNode;
};

/**
 * Canonical Number / Amount column (Zone 6). Enforces `tabular-nums` and optional right alignment.
 */
export function numberColumn<TData>({
  id,
  header,
  getValue,
  cell,
  align = "left",
  enableSorting,
  help,
}: NumberColumnInput<TData>): ColumnDef<TData> {
  return {
    id,
    header: align === "right" ? () => <div className="text-right">{header}</div> : header,
    meta: { align, zone: "numbers", title: header, ...(help ? { help } : {}) },
    ...(enableSorting !== undefined ? { enableSorting } : {}),
    accessorFn: getValue,
    cell: ({ row }) => (
      <div className={cn("tabular-nums", align === "right" && "text-right")}>
        {cell ? cell(row.original) : getValue(row.original)}
      </div>
    ),
  };
}

export type TableColumnZones<TData> = {
  /** Zone 1: Checkbox / row selection */
  select?: ColumnDef<TData>[];
  /** Zone 2: Primary identifier (Title / Name / Subject / Number) */
  primary: ColumnDef<TData>[];
  /** Zone 3: Descriptive & relational columns (Customer, Type, Assignee, Plan, etc.) */
  relations?: ColumnDef<TData>[];
  /** Zone 4: Status / State badge column(s) */
  status?: ColumnDef<TData>[];
  /** Zone 5: Dates / Times (When, Trial ends, Created, Updated, etc.) */
  dates?: ColumnDef<TData>[];
  /** Zone 6: Numbers / Counts / Amounts (Quantity, Seats, Amount, Total, etc.) */
  numbers?: ColumnDef<TData>[];
  /** Zone 7: Sticky right row actions (`actionsColumn`) */
  actions?: ColumnDef<TData>[];
};

/**
 * Assembles a table's `ColumnDef<TData>[]` in the mandatory 7-zone canonical order
 * (ADR 0040): `[select] → [primary] → [relations] → [status] → [dates] → [numbers] → [actions]`.
 * Each column carries its zone, which lays out the stacked phone row.
 */
export function createTableColumns<TData>({
  select = [],
  primary,
  relations = [],
  status = [],
  dates = [],
  numbers = [],
  actions = [],
}: TableColumnZones<TData>): ColumnDef<TData>[] {
  return [
    ...tagZone({ columns: select, zone: "select" }),
    ...tagZone({ columns: primary, zone: "primary" }),
    ...tagZone({ columns: relations, zone: "relations" }),
    ...tagZone({ columns: status, zone: "status" }),
    ...tagZone({ columns: dates, zone: "dates" }),
    ...tagZone({ columns: numbers, zone: "numbers" }),
    ...tagZone({ columns: actions, zone: "actions" }),
  ];
}
