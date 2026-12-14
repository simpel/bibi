A section that expands and collapses under its trigger, with no styling of its own.

## When to use
- Hide secondary detail (advanced options, a long description, a legend) behind one click.

## When not to use
- For several related sections where one opens at a time (an accordion) or for primary content the user needs.

## Anatomy and props
- `Collapsible` (props `open`, `defaultOpen`, `onOpenChange`, `disabled`), `CollapsibleTrigger` (`asChild`), `CollapsibleContent` (Radix primitives with `data-slot`).
- Consumer provides the trigger look, the chevron and the content.

## Target design
- Trigger is a 44px-tall row or button with the label at the left and a 16px chevron at the right that rotates 180 degrees when open; `--fg` label, `--fg-muted` chevron.
- Focus: 2px `--focus` outline, offset 2px. Content has 12px top spacing; no border or card unless the caller adds one.
- Height transition at most 150ms, off under `prefers-reduced-motion`.
- 375px: the trigger spans the full width.

## Unification
- Keep as is, 2 call sites.

## Today in code
- None found (`collapsible.tsx` is an unstyled wrapper).

Source: packages/ui/src/components/collapsible/. Preview is a static rendition of the target design.
