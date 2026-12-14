A tiny provider that gives the UI library its own translated strings (today just "Close"), so `@bibi/ui` never holds text.

## When to use
- Mount `UiLabelsProvider` once near the app root with the organization's language, so Dialog and Sheet close buttons are announced correctly.

## When not to use
- For app copy: that goes through next-intl. Do not add labels here unless a library component needs a string.

## Anatomy and props
- `UiLabels` type (`{ close: string }`), `UiLabelsProvider` `{ labels, children }`, `useUiLabels()`, `UiLabel` `{ name }` (renders one label).
- Default labels are `{ close: "Close" }`.
- Consumer provides the translated strings.

## Target design
- No visual output of its own: it fills screen-reader-only text (`sr-only`) such as the close button's name.
- Every key must exist in both `sv` and `en` messages.
- 375px: not applicable.

## Unification
- Keep the provider. `UiLabel` has 0 external call sites (only Dialog and Sheet use it internally); the audit marks it dead as an export, so drop it from `index.ts`.

## Today in code
- None found. `UiLabel` is exported but unused outside the library.

Source: packages/ui/src/components/ui-labels/. Preview is a static rendition of the target design.
