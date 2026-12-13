The chart frame: sizes a recharts chart to its parent, themes axes and grid with tokens and gives the chart one accessible name.

## When to use
- As the wrapper of every recharts chart in the app.

## When not to use
- Directly in pages: use a preset (BarSeriesChart and its wrappers) which also renders the data table.

## Anatomy and props
- `ChartContainer`: `label` (accessible name, `role="img"`), `children` (one recharts element), div props; default height `h-64` (256px).
- `chartSeriesColor({ index })`: returns `var(--chart-N)`, cycling through 1 to 5.

## Target design
- Series colours are `--chart-1..5` only; status hues never encode a series. Grid lines `--border-subtle`, ticks 11px `--fg-muted`, tooltip cursor `--bg-subtle`. No gradients or area fills; bars radius 3 to 4.
- Every chart repeats its numbers as text (legend plus a visible or screen-reader data table); series are named in text.
- 375px: full width, stacked vertically, height 224px; tooltips open on tap.

## Unification
- Merge with finance-charts and bar-charts into one `charts` folder (audit 2.8); define a separate categorical `--series-*` set only if five proves too few. Call sites: internal only.

## Today in code
- chart.tsx:31-33 targets recharts classes with legacy `fill-muted-foreground`, `stroke-border`, `fill-muted/50`.
- web `reservation/lib/pick-colors.ts` reuses chart tokens as table identity colours with `border-l-chart-N` left edges (audit 3.3).

Source: packages/ui/src/components/chart/. Preview is a static rendition of the target design.
