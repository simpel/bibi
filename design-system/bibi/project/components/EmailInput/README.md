An email field with a mail icon that trims whitespace, blocks spaces and cleans pasted text.

## When to use
- Any email address on a contact, venue or organization.

## When not to use
- Free text that may hold several addresses.
- Login forms handled by the auth screens.

## Anatomy and props
- `EmailInput`: props `value: string`, `onValueChange(value)`, plus input props except `type`/`onChange`; defaults `placeholder="name@example.com"`, `autoComplete="email"`. Renders `type="email"`, `inputMode="email"`, no autocapitalise or spellcheck.
- Parsing lives in `email-format.ts` (`cleanEmail`, `isAllowedEmailKey`); the value is cleaned on change, paste and blur.
- Consumer provides: value, `onValueChange`, label; errors via `aria-invalid`.

## Target design
- An `InputGroup`: leading addon with a 16px Lucide mail icon in `--fg-muted`, then the input. Frame, focus (outline on the group), invalid and disabled states as Input.
- Mobile keyboard: `inputMode="email"`; 16px text; 44px height on touch.
- At 375px: full width.

## Unification
- Becomes `InputGroup` + `InputGroupAddon` (icon) + the existing `email-format.ts` hook; web `components/form/email-field.tsx` collapses with phone, website and time into one `TextField kind="email"` (ui-audit 2.5). 1 call site.

## Today in code
- `email-input/email-input.tsx:33-37`: wrapper class copied in four components (`h-9`, `shadow-xs`, `ring-offset` focus-within ring, `rounded-md`).
- `email-input/email-input.tsx:84`: `text-sm` (14px) input text.

Source: packages/ui/src/components/email-input/. Preview is a static rendition of the target design.
