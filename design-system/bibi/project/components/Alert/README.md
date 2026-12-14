An inline notice with a tinted background, an icon, a title and a short description; no left stripe.

## When to use
- Explain a state of the page or form that the user should know about (setup needed, a warning, a failed step).
- Keep it near what it is about.

## When not to use
- For the result of an action: use Toast. For a note the user closes once: use the dismissible Alert (was HelpPanel).
- For form field errors: use the field's error text.

## Anatomy and props
- `Alert` (div, `role="alert"`) with `variant` default | destructive | warning; `alertVariants`.
- `AlertTitle` (one line, 500) and `AlertDescription` (muted body).
- An optional leading `svg` icon is placed in the first grid column by CSS.
- Consumer provides icon, title, description and any action.

## Target design
- Tones: neutral, info, success, attention, danger. Background `--*-subtle`, text `--fg`, icon in `--*-fg`; no border, no gradient, no shadow.
- `--radius-surface`, padding 12px 16px. Description at 14px/20px; an action sits below on phones.
- `dismissible` shows a 44px-target close button (`--fg-muted`).
- 375px: full width, icon stays top-left, action drops under the text.

## Unification
- Becomes `Callout` with `tone` and `dismissible`, absorbing Alert (11 uses), SetupNotice (2), HelpPanel and MissingField (audit 2.6). Tone `warning` is renamed `attention`; `destructive` becomes `danger`.
- `archive-preview-panel.tsx:31` moves to the danger Alert.

## Today in code
- `alert.tsx`: `border-destructive/40 bg-destructive/5` and `border-warning/60 bg-warning/10` tints with borders; `variant="default"` uses card colours.
- `alert.tsx` icon is `translate-y-0.5` hacked in CSS.

Source: packages/ui/src/components/alert/. Preview is a static rendition of the target design.
