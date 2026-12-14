A multi-line text field for notes and descriptions, styled like Input.

## When to use
- Internal notes, descriptions and messages longer than a line.

## When not to use
- Short values: use `Input`.
- Formatted or structured content: use the markdown editor or typed fields.

## Anatomy and props
- `Textarea`: native textarea props (`value`, `onChange`, `rows`, `placeholder`, `disabled`, `aria-invalid`). Slot `data-slot="textarea"`.
- Consumer provides: label, value, handler, optional character hint.

## Target design
- Same frame as Input: `--bg`, 1px `--border-control`, `--radius-control`, 16px text on 24px line height, padding `--space-2` / `--space-3`.
- Min height 88px (about 3 lines); resizes vertically only. States as Input: focus outline, invalid border `--danger-fg`, disabled 45%.
- At 375px: full width; the field grows with content rather than scrolling inside a tiny box.

## Unification
- Shares `inputFrameVariants` with Input (ui-audit 2.5). 4 call sites. Keep as a separate element.

## Today in code
- `textarea/textarea.tsx:11`: `min-h-20`, `text-sm`, `shadow-xs`, `ring-offset` focus ring on `ring-ring`, `rounded-md`.

Source: packages/ui/src/components/textarea/. Preview is a static rendition of the target design.
