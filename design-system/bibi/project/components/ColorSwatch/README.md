A small dot in a colour the organization chose as data, shown beside the label it belongs to.

## When to use
- Marking organization-defined statuses, states and categories (21 call sites): inside an outline badge, a select item, a table cell or a legend.

## When not to use
- Fixed meaning (success, attention, danger): use a tone `Badge`.
- A fill behind text, or a coloured card edge: never.

## Anatomy and props
- `ColorSwatch`: props `color` (a CSS colour string as data), `size` (sm | md), plus span props. `aria-hidden`; the label next to it carries the meaning.
- Exports `colorSwatchVariants` (cva). Consumer provides: the colour from data and the adjacent text.

## Target design
- Sizes: sm 10px (in text and badges), md 16px (in pickers and lists). Round, 1px `--border` ring so pale colours stay visible on `--bg`. Never the only carrier of meaning: always paired with text.
- It is the dot of `Badge dot` for organization statuses (`--c` in the system CSS).
- At 375px: unchanged; the item row around it is 44px.

## Unification
- Stays as the one dot primitive; Badge `tone="org"` and `StatusBadge` use it (ui-audit 2.1, 2.x). 21 call sites.

## Today in code
- None found in the component; the colour is passed as data. Defaults elsewhere: `#64748b` in two web form schemas (ui-audit 3.1).

Source: packages/ui/src/components/color-swatch/. Preview is a static rendition of the target design.
