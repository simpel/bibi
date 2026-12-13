A headline figure with a label, a small trend line and a trend value, for dashboards.

## When to use
- KPI tiles at the top of a dashboard (2 to 4 per row).

## When not to use
- Facts of one record: use KeyFacts.
- Detailed series: use a chart with a data table.

## Anatomy and props
- `StatCard`: `label`, `value` (ReactNode; caller renders it, e.g. `MoneyNumberFlow`), `tone` `neutral | positive | pending | negative` (the dot), `hint`, `series` (`StatPoint[]`: `label`, `value`, `text`; fewer than 2 draws no line), `trend` (`StatTrend`: `direction`, `tone` `good | bad | neutral`, `text`, `description`), `description`.
- `StatCards`: the auto-fit grid (min 10rem).

## Target design
- A flat `Card` with 16px padding. Label `.t-caption`; figure `.t-figure` (Archivo, tabular). The dot uses status colours with a text label beside it; the trend uses `--success-fg`, `--danger-fg` or `--fg-muted` plus an arrow icon and sign.
- Line: 1.5px stroke in `--accent` (or `--fg-muted` when neutral), no area fill, no draw animation. Hover shows a popover tooltip with the point; keyboard focus reaches the same text.
- 375px: 2-up grid, figure 18px/24px, hint shortened.

## Unification
- Built on `Card` (audit 2.2) with `MoneyTotals size=lg` as its sibling: share the figure and dot styles. Call sites: 9.

## Today in code
- stat-card-line.tsx:59-79 SVG gradient fill; `:80` and `:90` fade-in and `stat-line-draw` animations (keyframes in base.css).
- stat-card-variants.ts:4 `shadow-none` override; `:31` primary-coloured line; serif `font-light` value.

Source: packages/ui/src/components/stat-card/. Preview is a static rendition of the target design.
