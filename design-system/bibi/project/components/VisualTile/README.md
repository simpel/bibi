A record's picture as a square tile: its image, else its Lucide icon, else a neutral package icon.

## When to use
- Beside an item, room or package name in a list row, card header or picker.

## When not to use
- Large hero images or galleries.
- People: use Avatar.

## Anatomy and props
- `VisualTile`: `src` (image URL, wins), `icon` (Lucide name), `alt` (text alternative; omit when the name sits next to it, then it is `aria-hidden`), `size` `xs | sm | md | lg`.
- `isIconName({ name })` tests a Lucide name.

## Target design
- Sizes 20, 36, 48, 96 px; radius `--radius-xs` at xs, `--radius-control` at sm/md, `--radius-surface` at lg.
- Neutral: `--bg-muted` fill, `--fg-muted` icon, image `object-fit: cover`. Never tinted with the accent.
- 375px: in list rows use md (44px target area) beside a two-line title.

## Unification
- Keep as is. Not a card; do not merge with Card (audit 2.2). Call sites: 9.

## Today in code
- visual-tile.tsx:11-14 uses legacy `rounded-md`, `bg-muted`; sizes are fine.

Source: packages/ui/src/components/visual-tile/. Preview is a static rendition of the target design.
