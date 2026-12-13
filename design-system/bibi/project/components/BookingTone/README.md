Card and row cues for a booking (following, done, needs attention); the dashed border, row stripe and legend are removed, the IssueBadge and `attentionOf` stay.

## When to use
- Use `attentionOf` to decide whether a booking is blocked (danger) or needs fixing (attention).
- Use `IssueBadge` to say it in words in a card header or a row's first cell.

## When not to use
- Do not draw attention as a dashed 2px card border, a left stripe on a row, or a legend of such cues.
- Do not pulse or ring a card for "live" (ADR direction: no running rings, no live pulse).

## Anatomy and props
- `CardIssue`: `key`, `level` error | warning, `label`, optional `detail` (tooltip), optional `icon` "clock".
- `CardAttention` `"error" | "warning" | null`; `CardSurface` `{ following?, done?, attention? }`.
- `attentionOf({ issues, blocked, tentative })`, `cardSurfaceProps({ surface })`, `rowSurfaceProps({ surface })`, `surfaceOfLine({ line })`, `cardSurfaceVariants`.
- `IssueBadge` `{ issue, className?, iconOnly? }`; `CardLegend`, `LegendItem` (legend).

## Target design
- Attention is one badge: danger (octagon icon) when blocked, attention (triangle or clock icon) when it needs fixing or is a soft hold. At most one attention badge per record, next to the single status (dot plus name).
- Cards keep the flat 1px `--border-subtle` border; a following card has no fill, a done card uses `--fg-muted` text (no opacity fade on controls).
- Rows: the badge sits in the first cell; no stripe.
- `iconOnly` only in compact headers; tooltip carries label and detail; focusable badge shows the 2px `--focus` outline.
- 375px: badge under the title, full width of the row's meta line.

## Unification
- `IssueBadge` becomes a thin wrapper of Badge (tone danger or attention, icon leading, tooltip), per audit 2.1 and 2.3.
- `cardSurfaceProps` keeps only `following` and `done`; `ATTENTION_BORDER`, `ATTENTION_ROW`, `rowSurfaceProps` stripe and `CardLegend` / `LegendItem` are removed. `surfaceOfLine` and `attentionOf` stay (callers use the badge instead of a border).

## Today in code
- `booking-tone.ts:44-56`: 2px dashed `border-destructive` / `border-warning` and `inset-shadow-[5px_0_0_0_...]` row stripe (banned left stripe).
- `card-legend.tsx`: floating legend of the cues, uses `shadow-sm` swatches and `LiveBorder`.
- `issue-badge.tsx`: relies on Badge `destructive` / `warning` variants and `size-3` icons.

Source: packages/ui/src/components/booking-tone/. Preview is a static rendition of the target design.
