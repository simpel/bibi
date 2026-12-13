One order on one day of a timeline: customer, time, guests and value, expandable to the order's facts, with pin and open.

## When to use
- Lists of an order's days on My work and the calendar's day lists, where each card opens the order.
- Anywhere the same card as the pinned or hover calendar card is wanted, with expand.

## When not to use
- A full order summary in a popover or the assistant: use `OrderView` (bare).
- A kanban card: use `KanbanCard`.

## Anatomy and props
- `OrderDayCard` props: `booking: PinnedBooking`, `href`, `date`, optional `subtitle`, `footer`, `actions` (icons before expand and pin, e.g. `CommentAction`), `facts: OrderViewFact[]`, `expanded`, `onToggle`, `surface: CardSurface` (soft, following, done), `live`, `className`.
- Wraps `CalendarHoverDetails` (detailed), `PinAction` and an expand button. The whole card links to the order; pin and expand sit above the link.

## Target design
- Flat card (`.card`), `--border-subtle` edge, hover `--border` and `--bg-subtle`; no shadow, no dashed edge, no running ring, no legend.
- One status (organization colour dot plus its name, standalone, not a badge) and at most one attention badge ("Soft hold", "2 clashes", "Unpaid"); an attention badge replaces any other cue. "Following" and "done" are shown in words (a caption, a check icon), not by tint.
- "Now" is a caption with a clock icon ("Now, until 16:00"), not a pulse or ring.
- Expanded: a `.facts` grid (Archivo labels) under the stats. Icon buttons are 44px on touch, 28px with a pointer.
- 375px: full-width, stats in two lines; expand opens inline; footer actions stack.

## Unification
- Becomes the shared flat `Card` plus `OrderView` content; `live` / `LiveBorder` / `LiveBadge` are removed (1 call site).
- The hover card, pinned card and this card should be one `OrderCard` with `density` options (audit §2).

## Today in code
- `order-day-card.tsx`: hand-rolled `rounded-xl border p-3.5 shadow-sm` div, not `Card`; `LiveBorder` (conic-gradient ring, `live-border.tsx:11`, `animate-live-shimmer`), `LiveBadge` pulsing dot (`live-border.tsx:45`).
- `apps/web/src/features/line/ui/order-day-model.ts:78,83,84,192` and `cursor-hover-details.tsx:220-221`: hex fallback state colours.
- `booking-tone.ts:54-55` row stripe via inset shadow.

Source: packages/ui/src/components/order-day-card/. Preview is a static rendition of the target design.
