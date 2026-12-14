The program's way of saying "this still needs a value": a small mark, an amber chip that opens the place to fill it in, and a framed group of fields.

## When to use
- `MissingButton` where one item is missing and a click opens where to fill it in.
- `MissingField` around form fields that still need values, with a hint.

## When not to use
- For a validation error on a field: use the field error. For a blocking problem: use Alert danger.

## Anatomy and props
- `MissingMark` `{ className? }`: small mark before a label.
- `MissingButton` (button props, `children`): amber chip that is a button.
- `MissingField` `{ hint?, children, className? }`: with `hint` the fields are framed; without it they are drawn as they are.
- `MISSING_STRIPES`: exported class string for the mark.

## Target design
- Attention tone only. `MissingButton` = Badge tone attention, interactive, with a `circle-dashed` icon in place of the stripe swatch; 2px `--focus` outline.
- `MissingField` = Alert tone attention (`--attention-subtle`, no border) holding the hint and a field group; fields keep normal input styling.
- Touch: the chip sits in a 44px target. 375px: field group stacks, hint above.

## Unification
- Stays its own concept ("to fill in"), built on Badge and Alert (audit 2.4, 2.3): `MissingField` becomes `Callout tone="attention"` with fields inside. Call sites: MissingMark 1, MissingButton 1, MissingField 2.
- Proposal: drop the diagonal-stripe recipe; `MISSING_STRIPES` is removed with the pattern tokens consolidation.

## Today in code
- `missing.tsx:6`: `bg-[repeating-linear-gradient(45deg,...)]` (a gradient, banned), `border-warning`, `bg-warning/10`.
- `missing.tsx` MissingButton: own button with `ring-[3px]` focus and `px-2 py-0.5 text-xs`.
- `missing.tsx` MissingField: `border-warning/60 bg-warning/5` framed box.

Source: packages/ui/src/components/missing/. Preview is a static rendition of the target design.
