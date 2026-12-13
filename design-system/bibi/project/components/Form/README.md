The react-hook-form bindings: a form context plus label, control, hint and error parts that wire ids and aria for you.

## When to use
- Every staff form that has validation: create and edit dialogs, pages and sheets (119 `Form`, 70 `FormController`, 65 `FormItem`, 56 `FormMessage` uses).

## When not to use
- A single stand-alone input outside react-hook-form: compose `Label` and a control by hand.
- Read-only display: use facts or `FieldValue`.

## Anatomy and props
- `Form` (= react-hook-form `FormProvider`; spread `useForm()` into it), `FormController` (a `Controller` that also provides the field name), `FormItem` (a `grid gap-2` that owns the generated id), `FormLabel`, `FormControl` (Slot; sets `id`, `aria-invalid`, `aria-describedby`), `FormDescription`, `FormMessage` (`errorText` prop replaces the error's own text), `useFormField`.
- Consumer provides: `useForm` with a Zod resolver, the `FormController` `render` returning the control, localised copy.

## Target design
- Vertical rhythm: `--space-6` between fields, 6px label to control, hint and error lines at 13px below (`--fg-muted` / `--danger-fg`). Error text names the problem and the fix; it is attached with `aria-describedby`.
- On submit with errors focus moves to the first invalid control and a summary is not needed for fewer than three.
- At 375px: one column, labels above, the primary Save pinned in a bottom bar; secondary Cancel beside it. Forms longer than one screen group fields under `h3` headings.

## Unification
- Keep as is. Rename `FormController` toward `FormField` only if the plain `FormField` is removed (see FormField) (ui-audit 2.x, dead exports).

## Today in code
- `form/form-message.tsx:13,33`: `text-sm` hints and errors where the system uses 13px.
- Otherwise None found; colours already go through `text-destructive` and `text-muted-foreground` tokens.

Source: packages/ui/src/components/form/. Preview mounts the real components; the bundle also exposes `useForm` (react-hook-form) for previews only.
