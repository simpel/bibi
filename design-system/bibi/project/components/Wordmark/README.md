The Bibi logo as inline SVG, in full or cropped to the "B" for icon-sized places.

## When to use
- App bar and sidebar header, auth and welcome pages, public booking and payment shells.

## When not to use
- Never redraw, recolour outside text colour, rotate, outline or animate it. It is not a loading indicator (Loading no longer animates it).

## Anatomy and props
- `Wordmark` props: `size` xs | sm | md (default) | lg | xl | 2xl | 3xl, or a number (pixel height) or a CSS height string; `label` (accessible name, default "Bibi"); `variant` wordmark | initial; svg props.
- `wordmarkVariants` (cva, heights 20 / 24 / 32 / 40 / 48 / 64 / 80px). `WordmarkPresetSize` type.
- Viewboxes: `0 0 189 125` (full), `3 45 76 76` (initial). Paths fill `currentColor`.

## Target design
- Colour is `--fg` (ink) on light and dark; on an accent or brand surface use `--on-accent`. Height-driven, width auto.
- `initial` for 16 to 24px slots (browser tab, avatar tile, collapsed sidebar).
- Clear space: half the height of the B on every side; smallest full wordmark 20px high.
- 375px: `sm` or `md` centred in the app bar; the `initial` in the collapsed sidebar.

## Unification
- Keep as is. 8 call sites. `Loading` stops using it (see Loading). The Cherry Bomb One font is loaded but never used (the wordmark is SVG paths), so remove the font.

## Today in code
- `wordmark.tsx`: `fill-current text-foreground` (a role colour, fine). No hard-coded colours.
- Cherry Bomb One is loaded in `apps/web/src/app/[locale]/layout.tsx:5-35` and `--font-cherry-bomb` is unused.

Source: packages/ui/src/components/wordmark/. Preview is a static rendition of the target design.
