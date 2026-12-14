A plain label, control, hint and error wrapper for forms that do not use react-hook-form.

## When to use
- A tiny one-off form without `useForm` (none today).

## When not to use
- Any form with validation: use `Form` with `FormItem` and friends.
- Do not add new call sites: it is dead code.

## Anatomy and props
- `FormField`: props `id` (must equal the control's id), `label`, `description`, `error`, `required`, `className`, `children`. Renders a `Label`, the children, a description `p#<id>-description` and an error `p#<id>-error role="alert"`.
- Consumer provides: the control and its matching `id`.

## Target design
- Same look as a `FormItem`: label 14px/500, hint 13px `--fg-muted`, error 13px `--danger-fg`; gap 6px.
- Required shows the word "required" in `--fg-muted`, not a red star.

## Unification
- Remove: 0 call sites (ui-audit 1 point 7 and 2.x). The `Form*` parts are the pattern; delete `form-field/`, its story and its index export.

## Today in code
- `form-field/form-field.tsx:28`: red `text-destructive` asterisk as the required marker; `:33,:38` `text-sm` text. File to be deleted, not fixed.

Source: packages/ui/src/components/form-field/. Preview is a static rendition of the target design.
