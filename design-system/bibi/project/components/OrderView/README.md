A summary of one order: title, status, key facts, notes and warnings, used as an assistant result and inside popovers and trays.

## When to use
- Showing one order in the assistant's generative UI, a hover or pinned card, or a tray.
- A compact read-only summary with facts the viewer may or may not have access to (`null` value shows a placeholder).

## When not to use
- The order page itself (record header, tabs): use the page header and `RecordTabs`.
- One order on one day in a list: `OrderDayCard`.

## Anatomy and props
- `OrderView` props: `title`, `reference`, `eyebrow`, `subtitle`, `status: { name, color } | null`, `highlight`, `meta: OrderViewMetaRow[]` (`key`, `icon`, `text`), `facts: OrderViewFact[]` (`key`, `label`, `value | null`, `tone: default | warning`, `onSelect`), `hidden`, `notes`, `warnings`, `footer`, `headerActions`, `issues: CardIssue[]`, `bare`, `className`.
- `OrderViewFacts` (`facts`, `hidden`, `bare`) and `OrderViewMeta` (`rows`, `status`) are the two sub-parts.
- `bare` drops the card chrome for popovers that bring their own surface.

## Target design
- Card: flat, `--border-subtle`, `--radius-surface`, no shadow; bare inside a popover (`--shadow-popover` belongs to the popover). Title `.t-subheading`, reference muted tabular, eyebrow `.t-caption`.
- One status (organization colour dot plus its name, standalone, not a badge) and at most one attention badge from `issues` (amber or red pill). A fact with `tone: warning` is `--danger-fg` text.
- Facts as `.facts` (Archivo `.t-label` labels, values in sans); `onSelect` values are links (`--accent-fg`, underline).
- 375px: facts in a 2-column grid, header actions fold into one more menu, footer button full width.

## Unification
- Merges with the hover card and pinned card content into one `OrderCard` (`OrderView` is the body).
- `StatusBadge` is a standalone dot plus name, never a badge. 1 call site today (assistant).

## Today in code
- `order-view.tsx` `CardTitle` and `text-[11px]` eyebrow; `order-view-facts.tsx` `text-destructive` facts.
- `order-view-meta.tsx` uses `StatusBadge` from `data-table-column-helpers`.
- Border rules `border-border/60` in the bare layout.

Source: packages/ui/src/components/order-view/. Preview is a static rendition of the target design.
