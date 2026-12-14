Finance chart presets over one bar chart base: money by month, ageing, forward booked, revenue by type and counts by month.

## When to use
- Dashboards and finance pages with money or counts per category or month.

## When not to use
- Status shares or time schedules.

## Anatomy and props
- `BarSeriesChart`: `label`, `categoryLabel`, `series`, `rows` (`ChartRow[]`: `label`, `points`), `orientation` `columns | rows`, `stacked`, `domain`, `table` `hidden | beside`.
- Presets: `MoneyByMonthChart`, `AgingChart` (`buckets`), `ForwardBookedChart` (`months`), `RevenueByTypeChart` (`types`), `CountByMonthChart` (`months`), each with `label`, `categoryLabel` and a value label.
- `ChartDataTable`, `ChartAxes`, `ChartTooltipBody`, `ChartPoint` (`value`, `text` preformatted).

## Target design
- Series use `--chart-1..5` in order; a money chart never uses `--danger` or `--success` for series (status is not a series). No gradients, no area fills, bars radius 3 to 4, animation off under reduced motion.
- Ticks and gridlines quiet (`--fg-muted`, `--border-subtle`); values formatted by the caller (Swedish "4 060 kr"). Tooltip is a popover with swatch and text.
- 375px: full width, one column, table under the chart, range selector in a bottom sheet.

## Unification
- Merge into one `charts` module with `bar-charts` and `chart` (audit 2.8); presets stay thin wrappers. Call sites: 1 to 2 each.

## Today in code
- bar-series-chart.tsx uses recharts `Bar` with `fill` from `chartSeriesColor` (fine); `stat-card-line.tsx:59-79` gradient is the one gradient in charts.
- Tooltip body uses legacy popover tokens.

Source: packages/ui/src/components/finance-charts/. Preview is a static rendition of the target design.
