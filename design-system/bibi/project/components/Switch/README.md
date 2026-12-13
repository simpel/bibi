An on/off toggle for a setting that takes effect right away.

## When to use
- Turning a feature, notification or flag on or off; a BOOLEAN custom field.

## When not to use
- Choices that need Save first or are one of several: use `Checkbox` or `Select`.
- An action: use `Button`.

## Anatomy and props
- `Switch`: Radix Switch props (`checked`, `onCheckedChange`, `disabled`, `id`, `aria-describedby`). Slot `data-slot="switch"` with thumb `switch-thumb`.
- Consumer provides: a label beside it (`Label htmlFor`), text that states the on meaning ("Notify me by email").

## Target design
- Track 36x20, pill. Off: `--bg-emphasis` with 1px `--border-control`; on: `--accent`; thumb `--bg` 16px, no shadow. Thumb slides 16px; no bounce.
- States: hover track one step darker; focus 2px `--focus` outline with 2px offset; disabled 45%.
- At 375px: label left, switch right, whole row 44px and tappable.

## Unification
- Keep as is (12 call sites). A BOOLEAN field control wraps it.

## Today in code
- `switch/switch.tsx:12`: `shadow-xs` and `ring-offset` focus ring; `:19` `shadow-sm` on the thumb.

Source: packages/ui/src/components/switch/. Preview is a static rendition of the target design.
