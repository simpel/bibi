A task on the calendar: a point at its due time, drawn as a hairline tick with the task icon, time and title, never filled.

## When to use
- Placing a task on a timeline track (the calendar's tasks lane, an asset row echo).

## When not to use
- Task lists: `TaskRow`. Bookings: use the booking bar.

## Anatomy and props
- `TaskCalendarMarker`: `label`, `timeLabel` (pre-formatted, "14:00"), `done`, `overdue`, `href`, `onClick`, `bare`, `className`, `style` (the caller places it: absolute, `left`/`width` from the track).
- `bare` = an outline-only echo on an asset's row: no words, `pointer-events-none`, `aria-hidden`.
- `taskCalendarMarkerVariants` (`bare`, `done`, `linked`). It is a link when `href` is set, a button with `onClick`, else a span. Internal to the calendar; not meant for app use.
- Width responds by container: below 4.5rem the time hides, below 2.5rem the title hides, below 1.25rem the icon hides.

## Target design
- A 1px `--border-control` tick at the left edge, transparent fill, icon `--fg-muted`; time in `--danger-fg` when overdue; done at 60% opacity with a struck-through title.
- Hover `--bg-subtle` when linked; focus 2px `--focus` outline. The accessible name is "14:00 · title" at every width.
- The tick is a left edge on a point marker, not a decorative stripe on a card; keep it a 1px edge so it reads as a time point.
- 375px: the calendar shows the agenda list, so tasks appear as `TaskRow`s; the marker is for the timeline view only.

## Unification
- Keep; import styles from `TaskLook`. Audit marks it internal-only: leave `index.ts`.

## Today in code
- `task-calendar-marker.tsx` uses `border-l border-task` (one left edge; acceptable as a time tick) and `focus-visible:ring-2` instead of the shared outline; `text-task`; `hover:bg-accent/40`.

Source: packages/ui/src/components/task-calendar-marker/. Preview is a static rendition of the target design.
