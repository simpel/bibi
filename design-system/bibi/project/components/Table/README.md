The plain semantic table primitive for static tabular content inside cards and documents.

## When to use
- Small read-only tables: order lines, totals, permission lists.

## When not to use
- Lists of records with sort, selection or paging: use DataTable.

## Anatomy and props
- `Table` (wraps in a scrolling container), `TableHeader`, `TableBody`, `TableFooter`, `TableRow` (`data-state=selected`), `TableHead`, `TableCell`, `TableCaption`; all take native element props.
- Internal-only today (not imported by web); keep out of the public export list.

## Target design
- Header cells in Archivo uppercase (`.t-label`), 1px `--border` under the header and `--border-subtle` between rows, cells 14px with 12px horizontal padding; numbers right-aligned, tabular. Footer row 600. Selected row `--accent-subtle`; hover `--bg-subtle`.
- 375px: horizontal scroll inside its container; never page-level scroll. Prefer list rows for record lists.

## Unification
- Becomes the base for `DataTable` markup and the target of a `.table` token set; mark as internal (audit 2.11). Call sites: internal only.

## Today in code
- table.tsx:58 `h-10 … text-xs font-medium text-muted-foreground` header (not the label role); `:34` `bg-muted/50` footer fill; `:45` `hover:bg-muted/50`.

Source: packages/ui/src/components/table/. Preview is a static rendition of the target design.
