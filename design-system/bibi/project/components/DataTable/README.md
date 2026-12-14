The staff data table: sorting, drag-to-reorder columns, selection, bulk actions and pagination, with a list-row layout on phones.

## When to use
- Every list of records (orders, customers, venues, tasks, run sheets).

## When not to use
- A few static rows in a card or document: use Table.
- Time-based layouts: use the calendar or timeline.

## Anatomy and props
- `DataTable<TData, TValue>`: `columns`, `data`, `pagination` (server: `pageIndex`, `pageSize`, `pageCount`, `totalCount`, `onPaginationChange`, `labels`), `onRowClick`, `rowMenu`, `getRowId`, `rowClassName`, `rowSurface`, `selectedRowId`, `emptyText`, `textLabels`, `sorting`/`onSortingChange`, `manualSorting`, `columnOrder`/`onColumnOrderChange`, `selectable`, `canSelectRow`, `onSelectionChange`, `bulkActions`, `flush`, `layout`, `className`.
- Helpers: `createTableColumns`, `actionsColumn`, `statusColumn`, `dateColumn`, `numberColumn`, `selectColumn`, `DataTableRowActions`, `StatusBadge`.

## Target design
- From `--bp-tablet`: `.table` header in Archivo labels, `--border-subtle` row rules, selected row `--accent-subtle`, hover `--bg-subtle`; numbers right-aligned and tabular; sort icon in `--fg`. Focus 2px `--focus`.
- Phones (below 768px, built): the rows stack by column zone. Primary column = the title line (still the link); status (dot + name), the first date and the first number (labelled with its column title) on a second line; relations muted on a third; row actions fold into one ⋯ menu (primary actions first); a chevron when the row opens and has no actions. Rows 64px min, the right-click menu on long press, selection keeps its checkbox. The header row is replaced by a bar with select all and a sort control (column picker + direction, 44px targets). Pagination, empty text and `flush` work as on the table. Create is the one primary, pinned at the bottom (page level).
- Next: filter and bulk actions in a bottom sheet on phones.
- Status is one pale badge per row; row attention is an icon and badge in the first cell, never a stripe.

## Phone layout
- `layout`: `responsive` (default) stacks below 768px; `table` opts out and keeps a sideways-scrolled table (only when the columns genuinely must sit side by side, such as a grid of values to compare); `rows` always stacks (narrow panels, previews, stories).
- Zones come from `createTableColumns` (each column carries `meta.zone`) and from `statusColumn`, `dateColumn`, `numberColumn`. A table assembled by hand gets its first untagged column as the primary and the rest as relations; `select` and `actions` are found by id.
- The server and first paint render the table; phones switch after hydration, so desktop never flashes.

## Unification
- Every list gets the phone layout through `DataTable` (audit, UX 6.2 B). Wrapped by web `PersistedDataTable` (83 uses); `actionsColumn` 40, `createTableColumns` 30, `StatusBadge` 17. `StatusBadge` is a standalone dot plus name, never a badge.

## Today in code
- booking-tone/booking-tone.ts:54-55 row `inset-shadow-[5px_0_0_0_…]` left stripe via `rowSurface`.
- data-table-column-helpers.tsx:21 StatusBadge with inline `color-mix(… 22%)`.
- `flush` is the only card-aware mode.
- Phone rows: data-table-phone-row.tsx, data-table-phone-rows.tsx, data-table-phone-sort.tsx; zones in data-table-zones.ts; layout in data-table-layout.ts.

Source: packages/ui/src/components/data-table/. The preview mounts the real table and the real phone rows.
