Controls joined into one unit: a split button, an input with its action, or a short row of related buttons.

## When to use
- A split button: main action plus a menu chevron.
- An input joined to its submit button (e.g. a discount code and Apply).
- Two or three tightly related, equal choices with a shared outline.

## When not to use
- Filters or view switching: use the segmented control (Tabs `segmented`), which keeps a selected state.
- More than about four buttons: use a menu.
- Unrelated actions that only sit close together: use a plain row with `--space-2` gap.

## Anatomy and props
- `ButtonGroup`: a `div role="group"`; props `orientation` (horizontal | vertical) plus div props. Children are `Button`s, an `Input`, or a menu trigger; the group flattens inner radii and borders.
- `ButtonGroupSeparator`: props from `Separator` (`orientation`, default vertical); defaults to the input border colour, pass a colour for filled buttons.
- Consumer provides: the children and their handlers; `aria-label` on the group when it needs a name.

## Target design
- Outer radius `--radius-control`, inner corners square; the joint is a 1px `--border-control` (or `--on-accent` at low opacity between filled buttons).
- Focus: the focused child is raised above neighbours (z-index) and shows the 2px `--focus` outline.
- Height follows its children: 36px fine pointer, 44px coarse.
- At 375px: horizontal groups stay joined and share the row width equally; the vertical orientation is for narrow stacks of choices.

## Unification
- Keep as is (3 call sites). A segmented control (Tabs `segmented`) covers the selected-state case, so ButtonGroup stays for actions only (ui-audit 2.10).

## Today in code
- `button-group/button-group.tsx:7`: focus ring offset reset (`ring-offset-0`) works around the old Input ring; goes away with the shared focus token.
- `button-group/button-group.tsx:50`: `bg-input` separator on the old token name.

Source: packages/ui/src/components/button-group/. Preview is a static rendition of the target design.
