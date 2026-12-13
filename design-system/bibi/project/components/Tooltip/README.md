A short inverse label that names an icon-only control or shows an exact value, on hover and focus.

## When to use
- Name an icon button, or give the exact value behind a rounded one (a relative time, a truncated label).

## When not to use
- For rich content (use HoverCard or Popover), for anything the user needs on touch without a tap (write it on the page), or for error messages.

## Anatomy and props
- `TooltipProvider`, `Tooltip`, `TooltipTrigger` (Radix; use `asChild`), `TooltipContent`.
- `TooltipContent` props: `side` (top), `align` (center), `sideOffset` (6), `collisionPadding` (12), `avoidCollisions`, plus Radix content props.
- `Button` has a built-in `tooltip` prop (the usual way to use it).

## Target design
- Inverse: `--fg` background, `--bg` text, 12px/16px, `--radius-control`, padding 6px 12px, max width 256px, `--shadow-popover`.
- Opens on hover and keyboard focus after a short delay; closes on Escape. The trigger keeps its 2px `--focus` outline.
- Touch has no hover: never the only place for information; Button icons are 44px and also have an `aria-label`.
- 375px: collision padding keeps it inside a 12px margin.

## Unification
- Keep three primitives (audit 2.6): Tooltip (labels only), Popover (click), HoverCard (rich preview). 2 direct call sites plus Button `tooltip`.

## Today in code
- `tooltip.tsx`: `bg-foreground text-background`, `shadow-md`, `text-xs px-3 py-1.5`; fine apart from token renames.

Source: packages/ui/src/components/tooltip/. Preview is a static rendition of the target design.
