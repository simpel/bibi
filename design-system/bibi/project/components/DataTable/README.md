The staff data table: sorting, drag-to-reorder columns, selection, bulk actions and pagination, with a list-row layout on phones.

## When to use
- Every list of records (orders, customers, venues, tasks, run sheets).

## When not to use
- A few static rows in a card or document: use Table.
- Time-based layouts: use the calendar or timeline.

## Anatomy and props
- `DataTable<TData, TValue>`: `columns`, `data`, `pagination` (server: `pageIndex`, `pageSize`, `pageCount`, `totalCount`, `onPaginationChange`, `labels`), `onRowClick`, `rowMenu`, `getRowId`, `rowClassName`, `rowSurface`, `selectedRowId`, `emptyText`, `textLabels`, `sorting`/`onSortingChange`, `manualSorting`, `columnOrder`/`onColumnOrderChange`, `selectable`, `canSelectRow`, `onSelectionChange`, `bulkActions`, `flush`, `className`.
- Helpers: `createTableColumns`, `actionsColumn`, `statusColumn`, `dateColumn`, `numberColumn`, `selectColumn`, `DataTableRowActions`, `StatusBadge`.

## Target design
- From `--bp-tablet`: `.table` header in Archivo labels, `--border-subtle` row rules, selected row `--accent-subtle`, hover `--bg-subtle`; numbers right-aligned and tabular; sort icon in `--fg`. Focus 2px `--focus`.
- Phones: a list-row layout from column zones (primary column = title, relations and dates = meta, status = badge, chevron right); rows 64px min; Create is the one primary, pinned at the bottom. Sort, filter and bulk actions move to a bottom sheet.
- Status is one pale badge per row; row attention is an icon and badge in the first cell, never a stripe.

## Unification
- Add `mobileRow` (title/meta/status render) to `DataTable` so every list gets the phone layout (audit, UX 6.2 B). Wrapped by web `PersistedDataTable` (83 uses); `actionsColumn` 40, `createTableColumns` 30, `StatusBadge` 17. `StatusBadge` is a standalone dot plus name, never a badge.

## Today in code
- booking-tone/booking-tone.ts:54-55 row `inset-shadow-[5px_0_0_0_…]` left stripe via `rowSurface`.
- data-table-column-helpers.tsx:21 StatusBadge with inline `color-mix(… 22%)`.
- `flush` is the only card-aware mode; no phone layout exists today.

Source: packages/ui/src/components/data-table/. Preview is a static rendition of the target design.
