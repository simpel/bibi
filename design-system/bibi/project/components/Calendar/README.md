A month grid for picking a day or a range, built on react-day-picker.

## When to use
- Inside `DateButton` / `DateRangePanel`, or inline where a date is the main input (availability, reporting).

## When not to use
- Showing bookings over time: use the availability calendar or day snapshot.
- A single typed date: use a `DatePicker`.

## Anatomy and props
- `Calendar`: all react-day-picker props (`mode` single | range | multiple, `selected`, `onSelect`, `defaultMonth`, `disabled`, `locale`, `weekStartsOn`, `timeZone`, `numberOfMonths`), `className`, `classNames`, `components`. Exports `calendarLocales` (`sv`, `en` as en-GB) and the `DateRange` type.
- Internals: `CalendarDayButton` (a ghost icon `Button`), `calendar-class-names.ts`. Consumer provides: selection state and locale.

## Target design
- Day cells 36px on desktop and 44px on touch. Selected day: `--accent-subtle` with a 1px `--accent` ring and 600 weight (selection, not a solid blue fill); range middle `--accent-subtle`, ends ringed; today: 1px `--border` ring; outside days `--fg-subtle`; disabled struck through at half strength; hover `--bg-muted`; focus 2px `--focus` outline.
- Week starts Monday for sv; numbers tabular; header month name 600.
- At 375px: one month, 44px cells filling the width, previous and next as 44px buttons.

## Unification
- Keep as is (1 call site) with tokens swapped; today and selected use `--current` and `--selected` roles (ui-audit 3.7).

## Today in code
- `calendar/calendar-class-names.ts:25`: `text-[0.8rem]` weekday labels.
- `calendar/calendar-class-names.ts:33`: today `bg-accent text-accent-foreground`; `calendar/calendar.tsx:44`: range middle `bg-accent`, accent used for a non-action.
- `calendar/calendar.tsx:62`: `[--cell-size:--spacing(8)]` (32px cells, below the 44px touch target).

Source: packages/ui/src/components/calendar/. Preview is a static rendition of the target design.
