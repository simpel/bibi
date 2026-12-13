A phone field that formats as you type and has a searchable country code picker.

## When to use
- Mobile and landline numbers on contacts and venues.

## When not to use
- Numbers without a country concept (extensions, codes): use `Input`.

## Anatomy and props
- `PhoneInput`: props `value` (formatted, e.g. `+46 70 123 45 67`), `onValueChange`, `searchPlaceholder`, `emptyText`, plus input props. Renders `type="tel"`, `inputMode="tel"`, default placeholder `+46 70 123 45 67`.
- `PhoneCountryPicker`: props `country`, `onSelectCountry({ country })`, `disabled`, `searchPlaceholder`, `emptyText`; a popover with a Command list. Parsing in `phone-format.ts` (caret-safe formatting, allowed keys).
- Consumer provides: value, `onValueChange`, localised picker strings.

## Target design
- An `InputGroup`: leading addon is the country trigger (flag glyph, chevron, 28px target on desktop, 44px on touch), a hairline `--border-subtle`, then a tabular-number input. Popover uses `--shadow-popover` and `--radius-surface`.
- States as Input. At 375px: the country list opens as a full-screen sheet; the field stays one row.
- The flag is a country glyph, not an icon: allowed here because it is data.

## Unification
- Becomes `InputGroup` + country addon + `phone-format.ts` (ui-audit 2.5); web `components/form/phone-field.tsx` and the country field merge into `TextField kind="phone"`. 1 call site.

## Today in code
- `phone-input/phone-input.tsx:67-71`: copied wrapper (`h-9`, `shadow-xs`, `ring-offset` focus ring).
- `phone-input/phone-country-picker.tsx:47`: `h-7`, `text-xs`, `rounded`, `focus-visible:ring-1`: a fifth focus style and a 28px target.
- `phone-input/phone-input.tsx:171`: `text-sm`.

Source: packages/ui/src/components/phone-input/. Preview is a static rendition of the target design.
