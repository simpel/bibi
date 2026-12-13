The pointer-anchored hover card for bookings on the timeline: a floating summary with facts, contacts, pin and open, opened on hover, focus or tap.

## When to use
- Revealing a booking's details from a bar, block or chip without leaving the calendar or day snapshot.

## When not to use
- Explaining an icon or a short label: use a tooltip.
- Actions that need a form: open the booking sheet or the order.

## Anatomy and props
- `CursorHoverCard`: `children` (the trigger), `content`, `disabled`, `asChild`, `side` (default `top`), `align`, `sideOffset` (8), `className`, `surface: CardSurface`. Opens after 150 ms, closes after 120 ms, collision padding 16, width 23.5rem max.
- `CalendarHoverDetails` (about 330 lines): `booking` or `line`, `audience: internal | external`, `title`, `date`, `time`, `resource`, `group`, `state`, `order`, `customer`, `href`, `onOpen`, `notes`, `warnings` (plain amber text with a triangle, not badges), `footer`, `headerActions`, `extraActions`, `detailed`, `extraFacts`, `hideFacts`, `issues`, `stretchTitle`.
- `PinAction` (`booking`, `name`), `VisitAction` (`href`, `onOpen`, `title`), `BookingStats`, `bookingFacts`, `contactFacts`, `openable`, `cleanTitle`.

## Target design
- A popover: `--bg`, `--border`, `--radius-surface`, `--shadow-popover` (one of the few shadows allowed), no blur, no translucency. Content is `OrderView` bare: title, one state (dot plus name, no frame), one attention badge, facts.
- Pin and open are 28px ghost icon buttons with a pointer, 44px on touch; pinned = `--fg` icon with a filled glyph. Focus 2px `--focus`.
- Never the only way to reach the facts: every block is also keyboard focusable and opens the same content.
- 375px: hover does not exist; a tap opens the content as a full-screen sheet with a close button and the open-order action pinned at the bottom.

## Unification
- Becomes the popover content of one shared `OrderCard` (with `OrderView` and `OrderDayCard`); `PinAction` stays here (1 call site). `CalendarHoverDetails` should be split; the audit counts it as internal.

## Today in code
- `cursor-hover-card.tsx`: `shadow-2xl backdrop-blur-md bg-popover/95` (blur and heavy shadow).
- `cursor-hover-details.tsx:220-221` `#ffffff` and `#16a34a` fallback state colours.
- `hover-actions.tsx`: hard-coded English `aria-label`s ("Pin … to compare"); `text-primary` for a pinned state.

Source: packages/ui/src/components/cursor-hover/. Preview is a static rendition of the target design.
