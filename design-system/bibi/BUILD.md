# Building the design-system runtime

`pnpm --filter @bibi/ui build:design-system` writes, into `project/components/`:
- `bundle.js`: the real `@bibi/ui` components as one IIFE (`window.Bibi`), plus `useForm` from react-hook-form so the Form preview can drive a form, React/ReactDOM mapped to the globals; line 1 lists the components. It also mirrors `data-theme="dark"` on `<html>` to the `dark` class the app's tokens and `dark:` variants use.
- `lib/react.js`, `lib/react-dom.js`: our own IIFE builds of React 19 (`window.React`, `window.ReactDOM` incl. `createRoot`); listed under `libraries` in `project/design-system.json`.
- `bundle.css`: compiled Tailwind of `packages/ui` (`--accent` renamed `--ui-accent`, see the script), then `preview.css`.

Hand-written preview classes (`.btn`, `.card`, `.ds`, `.t-*`) live in `design-system/bibi/preview.css`; edit that, never `bundle.css`.
Run it after any change to `packages/ui/src`, `preview.css`, or tokens, before `/design:system`. `pnpm --filter @bibi/ui smoke:design-system` renders Button, Badge and Card from the built files.
