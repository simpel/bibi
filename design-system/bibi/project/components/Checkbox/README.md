A square tick box for an independent yes or no, or one of several that can all be chosen.

## When to use
- Selecting any number of options (diets, equipment, permissions), bulk selection in tables, agreeing to terms.

## When not to use
- An immediate on/off setting: use `Switch`.
- Exactly one of several: use a radio group or `Select`.

## Anatomy and props
- `Checkbox`: Radix Checkbox props (`checked` true | false | "indeterminate", `onCheckedChange`, `disabled`, `id`, `aria-invalid`). Slot `data-slot="checkbox"`.
- Consumer provides: a `Label` with `htmlFor` (the label is part of the tap target).

## Target design
- Box 18px, `--radius-xs`, 1px `--border-control` on `--bg`. Checked: `--accent` fill, `--on-accent` tick; indeterminate shows a dash. Fill is allowed because it is an action-state, not decoration.
- States: hover border `--border`; focus 2px `--focus` outline with 2px offset; disabled 45%; invalid border `--danger-fg`.
- At 375px: the whole row (box plus label) is at least 44px high; the 18px box is visually small but its hit area is the row.

## Unification
- Keep as is (14 call sites); radio and checkbox share one look in the system CSS (`.check`, `.radio`).

## Today in code
- `checkbox/checkbox.tsx:13`: `size-4` (16px) box, `shadow-xs`, `ring-offset` focus ring on `ring-ring`, `rounded-sm`.

Source: packages/ui/src/components/checkbox/. Preview is a static rendition of the target design.
