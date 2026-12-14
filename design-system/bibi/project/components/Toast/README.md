A short, passing confirmation of something that just happened, shown as an inverse bar that goes away by itself.

## When to use
- The result of an action the user took (saved, copied, sent, failed) when nothing on the page shows it.

## When not to use
- For errors that belong next to a field or section: use the field error or Alert. Do not duplicate an inline message in a toast (16 error toasts today; audit 6).
- For anything the user must act on: use Alert or a dialog.

## Anatomy and props
- `toast` is sonner's function (`toast.success`, `.error`, `.warning`, `.loading`, `.info`): 35 calls in 17 files.
- `Toaster` (`ToasterProps` = sonner props) mounted once near the app root.
- Consumer provides the message and optionally an action and duration.

## Target design
- Inverse: `--fg` background, `--bg` text, `--radius-surface`, `--shadow-popover` (floating, so it may have a shadow). 14px text.
- A status icon at the start in the matching tone; an optional text action in `--bg` underlined; a 44px close target on touch.
- Success auto-hides in 4s; error stays until closed. Max one toast on screen at 375px.
- 375px: full width minus 16px gutters, above the tab bar or pinned bottom bar, never over a primary action.

## Unification
- Keep as is (sonner), restyled through tokens: replace `--popover` / `--border` mapping with the inverse tokens.

## Today in code
- `toast.tsx`: `--normal-bg: var(--popover)` etc. map to the old token names; update to `--fg` / `--bg` roles and the Archivo-free sans font.
- Error toasts that duplicate inline errors in 16 places.

Source: packages/ui/src/components/toast/. Preview is a static rendition of the target design.
