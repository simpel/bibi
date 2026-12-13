REMOVED. A running gradient ring and a pulsing "LIVE" badge for an order that is happening now; replaced by the ordinary status badge.

## When to use
- Do not use. Show "happening now" with the record's single status badge (for example "Under way").

## When not to use
- Never draw a running ring, conic gradient, pulse or shimmer around a card, and never add a second "live" badge.

## Anatomy and props
- `LiveBorder` `{ className? }`: an absolutely positioned animated ring (conic gradient with `--live-angle`).
- `LiveBadge` `{ label, className? }`: a success pill with a pulsing dot.
- Used internally by `OrderDayCard` and `CardLegend`; not used by the app.

## Target design
- Nothing replaces the ring. The card stays flat with a 1px `--border-subtle` border.
- The state is one status badge (org status as a dot in an outline badge), which already sits in the card header; at most one extra attention badge.
- No motion at all for "live".
- 375px: same as any card.

## Unification
- Removed with the user's decision (no running rings, no live pulse). `LiveBadge` was a Badge `tone=success` (audit 2.1) and goes too. Remove `animate-live-shimmer`, `--live-angle` `@property` (`base.css`) and the keyframes in `tokens.css`. Also remove the "Live" entry of `CardLegend`.

## Today in code
- `live-border.tsx:11`: animated conic-gradient ring masked to a border (gradient, banned).
- `live-border.tsx:41`: `text-[10px] uppercase font-semibold bg-success/15`; `live-border.tsx:45`: `motion-safe:animate-pulse` dot.
- `base.css`: `@property --live-angle`; `tokens.css`: `--animate-live-shimmer`.

Source: packages/ui/src/components/live-border/. Preview is a static rendition of the target design.
