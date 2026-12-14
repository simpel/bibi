import { type Cell, flexRender, type Row } from "@tanstack/react-table";
import { ChevronRightIcon } from "lucide-react";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";
import { cn } from "../../lib/cn";
import { type CardSurface, rowSurfaceProps } from "../booking-tone/booking-tone";
import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from "../context-menu/context-menu";
import type { DataTableZone } from "./data-table-types";

export type DataTablePhoneRowProps<TData> = {
  row: Row<TData>;
  zones: Readonly<Record<string, DataTableZone>>;
  /** Plain column titles by id: a number is labelled with its column's title. */
  titles: Readonly<Record<string, string>>;
  selected: boolean;
  onRowClick?: (row: TData) => void;
  /** The row's long-press (right-click) menu items. */
  menu?: (row: TData) => ReactNode;
  rowClassName?: (row: TData) => string | undefined;
  rowSurface?: ((row: TData) => CardSurface | undefined) | undefined;
};

/** A stacked phone row with the same long-press menu as the table row's right-click menu. */
export function DataTablePhoneRow<TData>({ menu, ...props }: DataTablePhoneRowProps<TData>) {
  if (!menu) return <PlainPhoneRow {...props} />;
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <PlainPhoneRow {...props} />
      </ContextMenuTrigger>
      <ContextMenuContent>{menu(props.row.original)}</ContextMenuContent>
    </ContextMenu>
  );
}

type AnyCell<TData> = Cell<TData, unknown>;

const isBlank = <TData,>({ cell }: { cell: AnyCell<TData> }) => {
  if (!cell.column.accessorFn) return false;
  const value = cell.getValue();
  return value === null || value === undefined || value === "";
};

const render = <TData,>({ cell }: { cell: AnyCell<TData> }) => (
  <span key={cell.id} className="min-w-0">
    {flexRender(cell.column.columnDef.cell, cell.getContext())}
  </span>
);

/** Keeps a tap on a checkbox or menu from also opening the row. */
const stop = { onClick: (event: { stopPropagation: () => void }) => event.stopPropagation() };

/** Enter or Space on the focused row itself (not a control inside it) opens it. */
function openOnKey({ event, open }: { event: KeyboardEvent<HTMLDivElement>; open: () => void }) {
  if (event.target !== event.currentTarget) return;
  if (event.key !== "Enter" && event.key !== " ") return;
  event.preventDefault();
  open();
}

type PlainPhoneRowProps<TData> = Omit<DataTablePhoneRowProps<TData>, "menu"> &
  ComponentProps<"div">;

/** The row's cells by zone, in the user's column order, without blank values. */
function cellsByZone<TData>({
  row,
  zones,
}: Pick<PlainPhoneRowProps<TData>, "row" | "zones">): Partial<
  Record<DataTableZone, AnyCell<TData>[]>
> {
  const groups: Partial<Record<DataTableZone, AnyCell<TData>[]>> = {};
  for (const cell of row.getVisibleCells()) {
    const zone = zones[cell.column.id];
    if (!zone || isBlank({ cell })) continue;
    groups[zone] = [...(groups[zone] ?? []), cell];
  }
  return groups;
}

function PlainPhoneRow<TData>({
  row,
  zones,
  titles,
  selected,
  onRowClick,
  rowClassName,
  rowSurface,
  className,
  ...rest
}: PlainPhoneRowProps<TData>) {
  const cells = cellsByZone({ row, zones });
  const [select] = cells.select ?? [];
  const [actions] = cells.actions ?? [];
  const [date] = cells.dates ?? [];
  const [number] = cells.numbers ?? [];
  const facts = [...(cells.status ?? []), ...(date ? [date] : []), ...(number ? [number] : [])];
  const relations = cells.relations ?? [];
  const clickable = onRowClick !== undefined;
  const surface = rowSurface?.(row.original);
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: the row opens on click and Enter, like a table row; its controls stop the event
    <div
      {...rest}
      data-slot="data-table-phone-row"
      data-state={selected || row.getIsSelected() ? "selected" : undefined}
      tabIndex={clickable ? 0 : undefined}
      className={cn(
        "group/row flex min-h-16 items-start gap-3 border-border-subtle border-b px-4 py-3 transition-colors last:border-b-0 hover:bg-subtle data-[state=selected]:bg-accent-subtle",
        clickable &&
          "cursor-pointer focus-visible:bg-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
        rowClassName?.(row.original),
        surface ? rowSurfaceProps({ surface }).className : undefined,
        className,
        // A table's fixed row height (e.g. `h-16`) would clip the stacked lines: grow with them.
        "h-auto",
      )}
      onClick={() => onRowClick?.(row.original)}
      onKeyDown={(event) => openOnKey({ event, open: () => onRowClick?.(row.original) })}
    >
      {select ? (
        <span className="flex h-6 items-center" {...stop}>
          {render({ cell: select })}
        </span>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="min-w-0 font-medium text-body text-fg [&_a]:break-words">
          {(cells.primary ?? []).map((cell) => render({ cell }))}
        </div>
        {facts.length > 0 ? (
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-body-sm">
            {facts.map((cell) => (
              <span key={cell.id} className="flex min-w-0 items-center gap-1 tabular-nums">
                {zones[cell.column.id] === "numbers" ? (
                  <span className="text-fg-muted">{titles[cell.column.id]}</span>
                ) : null}
                {render({ cell })}
              </span>
            ))}
          </div>
        ) : null}
        {relations.length > 0 ? (
          <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-body-sm text-fg-muted [&_[data-slot=avatar]]:hidden">
            {relations.map((cell, index) => (
              <span key={cell.id} className="flex min-w-0 max-w-full items-center gap-x-1.5">
                {index > 0 ? <span aria-hidden>·</span> : null}
                {render({ cell })}
              </span>
            ))}
          </div>
        ) : null}
      </div>
      {actions ? (
        <span className="-my-1 shrink-0" {...stop}>
          {render({ cell: actions })}
        </span>
      ) : clickable ? (
        <ChevronRightIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-fg-muted" />
      ) : null}
    </div>
  );
}
