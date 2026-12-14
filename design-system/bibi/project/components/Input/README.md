The single-line text field: 36px (44px on touch), 16px text so phones do not zoom, one focus style.

## When to use
- Short free text: names, titles, codes, numbers (`type="number"`).
- Inside `FormControl` or `FormField` so label, hint and error are attached.

## When not to use
- Email, phone, website and time: use the dedicated inputs (they share the same frame).
- Choosing from a list: use `Select` or `Combobox`.
- Several lines: use `Textarea`.

## Anatomy and props
- `Input`: native input props (`type`, `value`, `onChange`, `placeholder`, `disabled`, `aria-invalid`, `aria-describedby`, `id`). Slot `data-slot="input"`.
- Consumer provides: the label (`Label`/`FormLabel`), the value and handler, `aria-invalid` for the error state.

## Target design
- Roles: `--bg` fill, 1px `--border-control`, text `--fg`, placeholder `--fg-subtle`, radius `--radius-control`, no shadow.
- States: hover border `--border-strong`; focus 2px `--focus` outline with 2px offset; invalid border `--danger-fg` plus an error line below (`--danger-fg`, 13px); disabled 45% opacity.
- Height `--control-height` (36px) fine, `--target-touch` (44px) coarse; text 16px always.
- At 375px: full width, one field per row, label above.

## Unification
- Stays the base; `InputGroup` (frame plus addon) is built from the same `inputFrameVariants` so Email, Website, Phone and Time stop copying the wrapper (ui-audit 2.5). 34 call sites.
- `SelectTrigger`, `DatePickerTrigger` and `Combobox` share that frame too.

## Today in code
- `input/input.tsx:12`: `h-9`, `text-sm` (14px: iOS zooms below 16px), `shadow-xs`, `ring-offset` focus ring on `ring-ring`, `rounded-md`.

Source: packages/ui/src/components/input/. Preview is a static rendition of the target design.
