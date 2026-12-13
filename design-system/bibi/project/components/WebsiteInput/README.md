A URL field with a globe icon that adds `https://` on blur.

## When to use
- A venue, customer or supplier website.

## When not to use
- Links that must stay exactly as typed, or non-web URLs.

## Anatomy and props
- `WebsiteInput`: props `value`, `onValueChange`, plus input props except `type`/`onChange`; default `placeholder="https://example.se"`, `autoComplete="url"`. Renders `type="url"`, `inputMode="url"`.
- `normalizeWebsiteUrl` in `website-format.ts` runs on blur (`example.se` becomes `https://example.se`).
- Consumer provides: value, `onValueChange`, label.

## Target design
- `InputGroup` with a 16px Lucide globe addon in `--fg-muted`; frame and states as Input; 44px on touch, 16px text.
- At 375px: full width; the on-screen keyboard shows `.` and `/` through `inputMode="url"`.

## Unification
- Becomes `InputGroup` + addon + `website-format.ts`; web `website-field.tsx` joins `TextField kind="website"` (ui-audit 2.5). 1 call site.

## Today in code
- `website-input/website-input.tsx:31-35`: copied wrapper (`h-9`, `shadow-xs`, `ring-offset`).
- `website-input/website-input.tsx:60`: `text-sm` input text.

Source: packages/ui/src/components/website-input/. Preview is a static rendition of the target design.
