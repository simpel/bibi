The main multi-asset timeline: one row per bookable asset (space, person, equipment), bookings as bars on an hour track, with holds, buffers, tasks and clashes.

## When to use
- Seeing what is free and held across many assets for a day or a range, and adding or opening a booking from a slot.
- Comparing bookings by pinning cards (the pinned tray) while you plan.

## When not to use
- One order's own day: use `DaySnapshot` or `OrderDayCard`.
- A restaurant's tables and sittings: use the reservation day screen (`FloorDrawing`, `ReservationView`).
- Customers never see this app. The `external` audience only renders what a customer bought on documents.

## Anatomy and props
- `AvailabilityCalendar` props: `assets: CalendarAsset[]`, `bookings: AssetBooking[]`, `today`, `locale`, `formatDate`, `labels: CalendarLabels`, optional `tasks`, `values`, `openingHours`, `initialLevel`, `initialRange`, `selectedId`, `onAdd`, `onOpen`, `onRangeChange`, `onShownChange`, and `layout` (`card` | `page`).
- Parts (internal): toolbar (range, level, filter, group picker), overview strip, `TimeAxis`, `AvailabilityGrid` > `AvailabilityRow` > `DayTrack`, tasks lane, `PinnedTray`, `BookingSheet`.
- `CalendarLegend` takes `states`, `withBuffers`, `withBlocked`, `notes`, `withTasks`.
- States are the organization's own (`CalendarState`: `name`, `color`, `ink`, `hold: hard | soft | none`); the consumer passes them as data.

## Target design
- Bars are neutral: hard hold = `--bg-emphasis` fill, soft hold = `--attention-subtle` with `--attention-edge` dashed edge, blocked = `--danger-subtle`. The state's own colour appears only as a dot before the label.
- Today is marked by an `--accent-subtle` day heading, never a top bar. Tasks are outlined ticks (see `TaskCalendarMarker`).
- Focus 2px `--focus`; selected booking `--accent-subtle` with an `--accent` edge. Hours are advisory: outside-hours slots stay clickable.
- 375px: the default is an agenda list for the chosen day (one `list-row` per booking, grouped by asset), with a segmented control Agenda / Timeline. The timeline stays available and scrolls sideways. Primary "Create order" is pinned at the bottom. Legend moves behind a help popover.

## Unification
- The internal `availability-grid.tsx` clashes in name with the reservation one; rename the reservation one `SlotGrid`.
- The three timeline drawers (this, `DaySnapshot`, web `day-workspace.tsx`) should share `TimeAxis` and lane packing. One `hatch` utility for soft holds.
- Today marker becomes a `--current` role (accent-subtle); notification dots use ink, not primary.
- Standardise a `WorkspaceToolbar` (left: view/date; right: primary and a more menu).

## Today in code
- `timeline-header.tsx:17` `h-1 bg-primary` top bar; `day-track.tsx:67` `h-1 bg-destructive` top bar.
- `calendar-marks.ts:23` and `day-value-bar.tsx:15` repeating-gradient hatches.
- `date-leaf.tsx` (4) and `time-axis.tsx` (2) arbitrary `text-[…]` sizes; `date-leaf.tsx:60` `text-black dark:text-white`.
- `search-toggle.tsx:26`, `group-picker.tsx:103` primary-filled dots and counts; `overview-strip.tsx:66` primary today marker.
- `availability-calendar-variants.ts` card layout uses `shadow-xs`.
- No phone layout.

Source: packages/ui/src/components/availability-calendar/. Preview is a static rendition of the target design.
