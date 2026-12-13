Sums of money as labelled, exact figures: the one way a total is shown.

## When to use
- Totals in a lane header (`sm`), beside a heading or toolbar (`md`) or as a page's headline tiles (`lg`).

## When not to use
- Trends over time: use StatCard.
- A single amount in a table cell: format it as text.

## Anatomy and props
- `MoneyTotals`: `items` (`MoneyTotalItem[]` with `key`, label, amount and `tone`), `flow` (`MoneyFlowSettings`: `locales`, `format`, `prefix`, `suffix`), `size` `sm | md | lg`, `memoryKey` (animate from the last value after a remount).
- `MoneyTotalFigure` renders one figure; amounts are never rounded and digits animate together (`NumberFlowGroup`).

## Target design
- Label `.t-caption` with a colour dot that is repeated by the label text (colour is never the only cue). Amount tabular: `.t-figure` at `lg`, sans 500 at `md`, sans 400 at `sm`.
- Amount text stays `--fg` (or `--danger-fg` for negatives); a pending amount is muted, its dot carries amber. `md` uses a 1px `--border-subtle` divider; `lg` tiles are flat hairline cards.
- 375px: `lg` tiles 2-up, `md` wraps to rows.

## Unification
- Share the figure and dot with StatCard (`tone` axis identical); `lg` tiles become `Card padding=sm`. Call sites: 1.

## Today in code
- money-totals-variants.ts:22 `shadow-none` override on tiles; `:57` `font-serif text-2xl font-light` amount; `:62`, `:64` `text-success` / `text-destructive` amount colours.

Source: packages/ui/src/components/money-totals/. Preview is a static rendition of the target design.
