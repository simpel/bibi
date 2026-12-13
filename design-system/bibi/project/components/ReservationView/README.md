Restaurant reservation results for the assistant and day views: a reservation card, a day list with totals, a slot grid and held-back tables.

## When to use
- Showing reservations, free slots or table blocks as a generative result in the assistant, or a compact read-only day summary.

## When not to use
- The staff day screen with the floor and drag actions (reservation day workspace and `FloorDrawing`).
- Guest booking (the public booking page).

## Anatomy and props
- `ReservationCard`: `reservation: ReservationViewData` (`time`, `party`, `tables`, `name | null`, `state: { label, color }`, `needs`, `warnings`, `note`), `tablesLabel`, `noTablesLabel`, `anonymousLabel`.
- `ReservationDayList`: `reservationsLabel`, `coversLabel`, `needs`, `rows` (`ReservationViewData & { id }`), `emptyLabel`, `tablesLabel`, `anonymousLabel`.
- `AvailabilityGrid` (rename `SlotGrid`): `groups: { id, name, slots: { time, available, warnings, detail }[] }[]`, `emptyLabel`, `unavailableLabel`.
- `TableBlockList`: `items: TableBlockViewData[]` (`id`, `tables`, `kind`, `blocking`, `period`, `note`), `emptyLabel`, `tablesLabel`.
- Times are pre-formatted in the room's zone; needs are counts against the organization's own lists.

## Target design
- Flat cards, `--border-subtle`, no shadow. Day list rows are `list-row`s; state is a standalone dot plus name; block kinds the same (red dot when blocking); needs are one muted line of text joined by " · " ("Gluten 5 · Wheelchair 1", one example of a configurable list), never badges.
- Slots: free = outline chip with `--border-control`, selected = `--accent-subtle` with `--accent` edge, taken = muted with strikethrough. Free is the normal state and is not tinted green. A warning is an amber icon plus words.
- Blocks: "Blocked" a danger pill, "Kept for walk-ins" a neutral pill.
- 375px: all four are single-column lists; slot chips are 44px high.

## Unification
- Rename `AvailabilityGrid` to `SlotGrid` (name clash with the calendar's internal grid).
- Cards become the shared flat `Card`; States use `StatusBadge` (dot plus name); `Badge` only for counts and attention. 1 call site each (assistant results).

## Today in code
- `availability-grid.tsx:56` free slots tinted `border-success/40 bg-success/10`; `text-warning-foreground` warnings (amber used as text).
- `reservation-card.tsx` and `reservation-day-list.tsx` use `text-warning-foreground` and `shadow-none` overrides on `Card`.
- `table-block-list.tsx` uses the `destructive` and `secondary` solid badge variants.

Source: packages/ui/src/components/reservation-view/. Preview is a static rendition of the target design.
