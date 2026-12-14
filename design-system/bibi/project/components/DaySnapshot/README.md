One day at a glance: an hour axis with a row per resource and the day's bookings as bars, to see where an order's lines fall among the others.

## When to use
- On an order or line form, to show the day's other holds around the lines being drafted.
- A quick read-only day for a few resources, with a hover card per block.

## When not to use
- Planning across many assets, days or zoom levels: `AvailabilityCalendar`.
- Restaurant tables: the reservation day screen.

## Anatomy and props
- `DaySnapshot`: `rows: DaySnapshotRow[]` (`id`, `label`, `group`, `href`, `blocks`), `startMinute`, `endMinute` (whole hours), `hourLabel({ hour })`; accepts `div` props.
- `DaySnapshotBlock` (`id`, `label`, `start`, `end`, `tone`, `href`, `details`) from `day-snapshot-lanes.ts`; overlapping blocks are packed into lanes.
- `DaySnapshotLabel` (`label`, `href`): the resource name, a link when it has a page.
- `tone`: `hard`, `soft`, `draft`, `clash`, `own`, `missing`. Each block opens a `CursorHoverCard` with `CalendarHoverDetails`.

## Target design
- Others' holds are quiet: hard = `--bg-emphasis`, soft = `--attention-subtle` with a dashed `--attention-edge`. This order's lines (`draft`, `own`) are `--accent-subtle` with an `--accent` edge (the current selection). `clash` = `--danger-subtle` + `--danger-fg` text. `missing` (a line with no time) = `--attention-subtle` with an alert icon and the words "No time", never stripes.
- Hour axis in `.t-label`, 1px `--border-subtle` verticals, tabular numbers. Focus 2px `--focus` on linked blocks.
- 375px: label column 7rem, the window narrows to the relevant hours; blocks keep a 24px minimum tap height and open the card as a full-screen sheet on tap.

## Unification
- Should reuse `TimeAxis` and the lanes of `AvailabilityCalendar` (audit §2.x). One shared hatch utility replaces the four repeating-gradient recipes. 2 call sites.

## Today in code
- `day-snapshot-variants.ts:20` repeating-gradient stripes for `missing`; `:13,17` draft and own tinted `primary`.
- `day-snapshot.tsx` own hour axis and lane packing (`day-snapshot-lanes.ts`).
- `bg-card` label chip over stripes; `text-warning-foreground` as text.

Source: packages/ui/src/components/day-snapshot/. Preview is a static rendition of the target design.
