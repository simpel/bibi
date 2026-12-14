A one-pixel line that divides content horizontally or vertically.

## When to use
- Between groups inside one surface (menu groups, a card's header and body, inline items).

## When not to use
- To make space: use gap and spacing. Do not stack it with a border on the same edge.

## Anatomy and props
- `Separator` props: `orientation` horizontal (default) | vertical, `decorative` (default true; set false when it carries meaning), Radix root props, `className`.
- `SeparatorProps` type.

## Target design
- 1px, `--border-subtle` for dividers inside a surface; `--border` between page regions.
- Horizontal fills the width; vertical fills the height of its flex row (16 to 20px between inline items).
- Decorative separators are hidden from assistive tech; meaningful ones use `role="separator"`.
- 375px: unchanged; list rows use their own bottom hairline.

## Unification
- Keep as is, 6 call sites. `.divider` in the preview CSS is the same line.

## Today in code
- `separator.tsx`: `bg-border` (target uses `--border-subtle` inside surfaces); no other debt.

Source: packages/ui/src/components/separator/. Preview is a static rendition of the target design.
