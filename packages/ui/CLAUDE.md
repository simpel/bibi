# @bibi/ui – design system

Shared component package for all UI in Bibi. Apps import **only** from here (`@bibi/ui`); no raw colors, radii or fonts in apps.

## Structure
- `src/styles/tokens.css` – the ONLY place for design tokens (colors, radius, spacing, fonts, shadows; light + `.dark`).
- `src/styles/base.css` – base styles (body, headings) via token utilities.
- `src/styles/index.css` – `@import "tailwindcss"` + tokens + base. Exported as `@bibi/ui/styles.css`.
- `src/components/<name>/<name>.tsx` – one component family per file (aim for ~150 lines per file and ~40 lines per function as a guideline, not a hard cut), plus `<name>.stories.tsx`.
- `src/lib/cn.ts` – `cn()` (clsx + tailwind-merge).
- `src/index.ts` – the only barrel file. Add each new component here.

## Consuming in an app
Source export (no build step): add `@bibi/ui` to `transpilePackages` (Next) and import the CSS once in the app's global CSS:
```css
@import "@bibi/ui/styles.css";
```
`index.css` has `@source "../"` so Tailwind finds the classes in the package.

## Tokens
- Values come from the Bibi design system (`design-system/bibi/project/tokens.json`). Change a value there and in `tokens.css` together, then re-sync with `/design:system`.
- Prefer role utilities (`text-fg-muted`, `bg-subtle`, `border-control`, `bg-accent-subtle`, `text-danger-fg`) over the shadcn names in new code; never a scale step (`--gray-7`) in a component. `bg-accent` is still shadcn's grey hover fill; the design system's blue `accent` is `primary`.
- Type: `text-display`/`text-title` with `font-serif` only for page titles; `text-heading`, `text-subheading`, `text-body*`, `text-caption` in sans; `font-wide` with `text-label` (uppercase) or `text-figure*` for wayfinding and key figures.
- Flat surfaces: no `shadow-xs`/`shadow-sm` (they are none); `shadow-popover` only on floating layers.
- Fonts are loaded by the app with `next/font` (`--font-schibsted-grotesk`, `--font-source-serif`, `--font-archivo`), by Storybook from Google Fonts. Sans `tabular-nums` takes its digits from `src/fonts/schibsted-tabular.woff2` (Schibsted Grotesk's `tnum` digits as plain digits, so punctuation stays tight; `next/font/local` in the app, `@font-face` in Storybook, inlined in the design-system bundle).
- New semantic token: add the value in `:root`/`.dark` (or the roles block) AND its `--color-*` mapping in `@theme inline`.
- Run `pnpm --filter @bibi/ui build-storybook` and review Foundations in light and dark mode.

Nothing outside `tokens.css` may contain hardcoded colors (hex/rgb/oklch), radii or fonts.

## Adding a component
1. Create `src/components/<name>/<name>.tsx`. Radix via `import { X as XPrimitive } from "radix-ui"`.
2. Named exports only. Props type with a name: `export type FooProps = ComponentProps<"div"> & VariantProps<typeof fooVariants>`. The component takes ONE props object.
3. Variants with `cva` (`fooVariants`, exported), always `defaultVariants`. Final class via `cn(fooVariants({ variant }), className)`.
4. Set `data-slot="foo"` on the root element; allow `className` and spread `...props`.
5. Token utilities only (`bg-primary`, `text-muted-foreground`, `rounded-md`, `border-input`); never `bg-[#...]`, `text-red-500` and the like.
6. Create `<name>.stories.tsx` (a default export of `meta` is allowed in stories) with `title: "Components/<Name>"`.
7. Export from `src/index.ts`.
8. Helper functions (non-components) take a single typed object: `fn({ a, b }: FnInput)`. The only exception is `cn(...inputs)`.

## Icon buttons
- Every icon-only button has a tooltip that says what a click does now ("Follow" / "Stop following", "Show sidebar" / "Hide sidebar"). `Button size="icon"` shows its `aria-label` as the tooltip; a mostly-icon button of another size passes `tooltip`; `tooltip={false}` only where another tooltip already covers it. Never `title`. `pnpm check:structure` refuses an icon button without a label.

## Title rows
- Title (and description) left, actions right on the title row: `CardHeader` + `CardAction`, actions as `HeaderActions`. Never actions in the card body or footer for the card's own commands.
- Title and actions stay on one row at every width: when it gets narrow the actions fold first (one action stays a button; several fold into one ⋯ menu, an action with its own choices becomes a submenu). Cards fold at `md`, `PageHeader` by its own width (`HeaderActions foldBy="header"`: secondary actions icons only under 64rem, the primary always keeps its label; one menu under 42rem). A leading element (a record's picture) moves to its own row above the title.

## Commands
- `pnpm --filter @bibi/ui typecheck` (`build` runs the same typecheck)
- `pnpm --filter @bibi/ui storybook` / `build-storybook` – dark mode is toggled in the toolbar.
