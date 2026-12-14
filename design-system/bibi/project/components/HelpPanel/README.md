A small piece of help the user closes once (a tip or a legend), shown in the page's flow.

## When to use
- A one-off tip or explanation near what it describes, dismissed for good.

## When not to use
- For a warning or error (Alert). Do not float it over the page: the floating legend is removed.

## Anatomy and props
- `HelpPanel` props: `children`, `onDismiss` (required; the caller remembers it), `dismissLabel` (the close button's accessible name), `floating`, `className`.
- `role="note"`; the close is an icon Button (ghost, 24px today).
- Web wrappers: `HelpHint` and `HelpTip` (10 files).

## Target design
- Neutral Callout, dismissible: `--bg-subtle` fill, 1px `--border-subtle`, `--radius-surface`, 14px text; the close button is 44px on touch (32px with a 44px hit area on desktop).
- Inline only; `floating` is removed (no shadow, no fixed position).
- 375px: full width, text wraps, close at the top right.

## Unification
- Becomes `Callout tone="neutral" dismissible` together with Alert, SetupNotice and MissingField (audit 2.6). 1 direct call site, 10 through web `HelpHint` / `HelpTip`.

## Today in code
- `help-panel.tsx`: `floating` branch with `bg-popover shadow-xl ring-1`, `fixed inset-x-4 bottom-4 z-40` (to remove); `bg-muted/40`; close button `size-6` (24px, under 44px).

Source: packages/ui/src/components/help-panel/. Preview is a static rendition of the target design.
