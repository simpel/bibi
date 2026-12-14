The text label of a form control: 14px medium ink, tied to its control by `htmlFor`.

## When to use
- Naming every Input, Select, Checkbox or Switch; always visible, never replaced by a placeholder.

## When not to use
- Section headings or captions: use heading or caption styles.
- Small uppercase eyebrows (Archivo `.t-label`): those are not form labels.

## Anatomy and props
- `Label`: Radix Label props (`htmlFor`, `children`, `className`). Slot `data-slot="label"`. Dims with its control through `peer-disabled`.
- Consumer provides: the text and the `htmlFor` id of the control; inside forms use `FormLabel`, which wires the id and the error colour.

## Target design
- Schibsted Grotesk 500, 14px on 20px line, `--fg`; error state `--danger-fg`; disabled follows the control at 45%.
- Sits above the control with 6px gap (`--space-2` in forms); required marker is the word "(required)" or an optional hint, not a red asterisk alone.
- At 375px: unchanged; a label wrapping a checkbox or switch is the 44px tap target for it.

## Unification
- Keep as is (24 call sites). `UiLabel` (ui-labels, 0 uses) is an unrelated name and goes away.

## Today in code
- `label/label.tsx:12`: `leading-none` (no line height), `peer-disabled` opacity-50. Otherwise None found.

Source: packages/ui/src/components/label/. Preview is a static rendition of the target design.
