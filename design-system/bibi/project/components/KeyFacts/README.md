The primary facts of a record in one row of label and value pairs, without a frame.

## When to use
- Under a record's title: 3 to 4 facts (guests, time, customer, total).
- A compact version inside a card or popover.

## When not to use
- Many fields: use a definition list or a form.
- Headline KPIs with trends: use StatCard.

## Anatomy and props
- `KeyFacts`: `facts` (`KeyFact[]`), `size` `lg | sm`, `className`.
- `KeyFact`: `label`, `value` (ReactNode), `preheader` (a tiny line such as the weekday), `truncate` (gives way first), `onSelect` (value becomes a button), `title` (full text of a truncated value).

## Target design
- Labels in Archivo Expanded uppercase (`.t-label`); values always in sans with tabular figures (never the label's wide face): `lg` 600 at heading size, `sm` 500 body. A state value is a dot plus its name, never a badge. Links in `--accent-fg`, underlined.
- `lg` aligns to the bottom so labels share a line; `sm` puts the label on top. Hover on a selectable value underlines; focus 2px `--focus`.
- 375px: a 2 by 2 grid (`.facts`), values may wrap to two lines, the customer truncates.

## Unification
- Keep, but retire the serif value type; shares the figure style with StatCard and MoneyTotals. Call sites: 5.

## Today in code
- key-facts.tsx:66 and :89 `text-[11px]` (the label role); `:31` serif values (`font-light text-2xl`) (serif is for the page title only).

Source: packages/ui/src/components/key-facts/. Preview is a static rendition of the target design.
