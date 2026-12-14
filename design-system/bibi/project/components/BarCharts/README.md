Two bar chart presets with a visible data table beside: stacked columns and a rate per category.

## When to use
- Stacked: a count split by type per period. Rate: a 0 to 100 % share per category (occupancy).

## When not to use
- Money by month or ageing: use FinanceCharts presets.
- Status breakdowns: use a list of badges and counts.

## Anatomy and props
- `StackedBarChart`: `label`, `categoryLabel`, `series` (`ChartSeries[]`), `rows` (`StackedBarRow[]`: `label`, `points`).
- `RateBarChart`: `label`, `categoryLabel`, `rateLabel`, `rows` (`RateBarRow[]`: `label`, `point`); `point.value` is 0 to 100, `point.text` is what tooltip and table say.
- Both wrap `BarSeriesChart` with `table="beside"`.

## Target design
- `--chart-1..5` in series order, bars radius 4, stacked bars 2px apart; horizontal rate bars use `--chart-1` with the value as text at the bar's end.
- Chart left, table right from `--bp-tablet` (`.table`, tabular numbers); legend in text. Tooltip is a popover.
- 375px: chart above table, full width; horizontal bars keep 36px rows.

## Unification
- Fold into a single `charts` module as thin wrappers over `BarSeriesChart` (audit 2.8). Call sites: 1 each.

## Today in code
- None found in bar-charts.tsx itself; inherits the chart token and shadow issues of FinanceCharts and Chart.

Source: packages/ui/src/components/bar-charts/. Preview is a static rendition of the target design.
