A relative time ("3 h ago") that always carries the exact date and time in a tooltip.

## When to use
- For when something happened or is due, in lists and feeds, where "3 days ago" reads faster than a date.
- Always use this instead of printing relative text yourself.

## When not to use
- For a booking's start or end, or a deadline that matters to the minute: show the exact time.

## Anatomy and props
- `RelativeTime` props: `dateTime` (ISO 8601 instant), `label` (relative text), `exact` (date and time in the right zone, for the tooltip), `time` props.
- Needs a `TooltipProvider` above it. It is a `button` wrapping a `time`; opens on hover, focus and tap.
- Zone comes from `effectiveTimeZone`, never the browser (ADR 0064).

## Target design
- Text in the parent's colour, `--fg-muted` in meta lines; dotted underline (`--fg-subtle`, 1px, offset 2px) to signal the tooltip.
- Tooltip is the standard inverse Tooltip with the exact time, tabular figures.
- Focus: 2px `--focus` outline, offset 2px.
- 375px: tap opens the tooltip and a second tap closes it; hit area 44px high via padding.

## Unification
- Keep. 1 call site in `@bibi/ui` plus the web wrapper `relative-time.tsx`.

## Today in code
- `relative-time.tsx`: `focus-visible:outline-2 outline-ring` (single outline, matches target); `cursor-default underline decoration-dotted`. None to fix.

Source: packages/ui/src/components/relative-time/. Preview is a static rendition of the target design.
