Read-only display of one stored custom-field value by its kind: text, tabular numbers and dates, or a row of pills for multi choice.

## When to use
- Showing a configured field's value in facts, tables and cards when it is already resolved to display text.

## When not to use
- Editing: use `FieldControls`.
- Do not add new uses: it is dead (0 call sites); web has `typed-fields/field-display.ts`.

## Anatomy and props
- `FieldValue`: props `kind` (TEXT | NUMBER | BOOLEAN | DATE | CHOICE | MULTI_CHOICE | LINK), `value` (string | readonly string[] | null | undefined, already resolved: list ids to names, booleans to yes/no), `empty` (default "–").
- Renders `span[data-slot="field-value"]`; MULTI_CHOICE renders a `Badge` per entry; NUMBER and DATE get tabular figures.

## Target design
- Text in `--fg`; empty shows an en dash in `--fg-muted`; numbers and dates tabular; multi choice pills use the neutral Badge (`--bg-emphasis`).
- At 375px: values wrap; pills wrap onto further lines.

## Unification
- Remove: 0 call sites (ui-audit 1 point 7); or, better, make it the single display used by the web `field-display.ts` and `FactList` so the two stop duplicating. Proposal: fold into `FactList` (ui-audit 2.x); delete if that is not done.

## Today in code
- `field-value/field-value.tsx:32`: variant `secondary` Badge that becomes the neutral tone; otherwise None found.

Source: packages/ui/src/components/field-value/. Preview is a static rendition of the target design.
