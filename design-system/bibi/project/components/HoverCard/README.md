A richer preview that opens beside a trigger on hover or focus, for a quick look without leaving the page.

## When to use
- A preview of a related record (customer, column help) that is useful but not needed.

## When not to use
- On touch as the only path (hover does not exist): the trigger must also link or open a Popover on tap.
- For forms or actions: use Popover or Sheet.

## Anatomy and props
- `HoverCard` (Radix root, `openDelay` 200), `HoverCardTrigger`, `HoverCardContent`.
- `HoverCardContent` props: `side` (top), `align` (center), `sideOffset` (8), `collisionPadding` (16), `avoidCollisions`, content props.
- Consumer provides the trigger and the preview body.

## Target design
- Same surface as Popover: `--bg`, 1px `--border`, `--radius-surface`, `--shadow-popover`, 288px wide, padding 16px.
- Body: a bold name, muted lines, at most one link; no buttons that change data.
- 375px: not opened by hover; the trigger navigates or opens the same content in a Popover on tap, width `min(288px, 100vw - 32px)`.

## Unification
- Keep (audit 2.6). `CursorHoverCard` should become HoverCard with a virtual anchor; `ContactName` is exposed as `PreviewCard` on the same primitive. 1 direct call site (plus `DataTableColumnHelp`).

## Today in code
- `hover-card.tsx`: popover look with `w-72`; same `shadow-md` and `rounded-md` as Popover.
- `cursor-hover/*` re-implements its own card styling (see CursorHover).

Source: packages/ui/src/components/hover-card/. Preview is a static rendition of the target design.
