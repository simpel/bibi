The typed controls for an organization's custom fields: text, number, switch, single choice, link and multi choice, all with the same value and onChange shape.

## When to use
- Rendering a configured field (TEXT, NUMBER, BOOLEAN, CHOICE, LINK, MULTI_CHOICE) inside a form where the organization defined the field as data.

## When not to use
- Fixed fields of the product: use the plain inputs.
- Read-only display: use `FieldValue`.

## Anatomy and props
- Shared `ControlProps<V>`: `value`, `onChange(value)`, `id`, `disabled`, `aria-invalid`, `aria-describedby`; `ControlChoice` = `{ value, label }`.
- `TextControl` (Input), `NumberControl` (decimal Input, string value), `BooleanControl` (Switch), `ChoiceControl` (Select; props `choices`, `placeholder`, `createLabel`, `onCreate` adds a last "Create value" entry), `LinkControl` (Combobox; `placeholder`, `searchPlaceholder`, `emptyText`), `MultiChoiceControl` (a Checkbox per value; `columns` 1 | 2, `emptyLabel`, `max`).
- Consumer provides: the choices, localised strings, and the form wiring from `FormControl`.

## Target design
- Each control inherits its base component's frame and states. Multi choice is a fieldset: checkboxes in two columns from tablet up, one column on phones; each row is a 44px label target.
- A boolean field puts its label beside the switch, switch at the end of the row.
- At 375px: everything one column; selects and comboboxes open as full-screen sheets.

## Unification
- Keep as is (1-5 call sites each); they are thin adapters and follow their bases through the unification of Input, Select, Combobox, Checkbox and Switch.

## Today in code
- None found: no own colours or sizes; debt is inherited from `Input`, `Select`, `Combobox`, `Checkbox`, `Switch`.

Source: packages/ui/src/components/field-controls/. Preview is a static rendition of the target design.
