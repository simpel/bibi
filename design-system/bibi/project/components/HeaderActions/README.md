The action cluster of a title row: one primary button plus secondary actions that fold into a more menu on small screens.

## When to use
- The right side of a page header or a card header (`CardAction`).
- Anywhere a title row has two or more commands.

## When not to use
- A single inline action in content: use a Button.
- Row-level actions in tables: use the table's actions column.

## Anatomy and props
- `HeaderActions`: `actions` (`TitleRowAction[]`), `moreLabel` (menu label), `foldBy` `screen | header`, `className`.
- `HeaderAction`: `id`, `label`, `icon`, `variant` `default | outline` (first action is primary), `onSelect`, `items` (submenu), `overflow` (icon-only ⋯ menu).
- A top-level action always has an icon. `collapseSingleChoice` turns a one-item menu into that action.

## Target design
- Exactly one filled `.btn-primary` per view: the first action. Others `.btn-secondary`; folded items are `.menu-item`s in a `.popover` (the only shadow).
- From `--bp-tablet`: all side by side. In a header narrower than 42rem: secondary actions show icons only (with accessible names), the primary keeps its label. Under that, one ⋯ button (44px target) opens the menu.
- Phones: when the record has an obvious next step, the primary moves to a bottom-pinned `.bottom-bar` button and only ⋯ stays in the header.
- Focus is the shared 2px `--focus` ring; disabled is 45% opacity.

## Unification
- Keep as is; it becomes the action slot of the shared `PageHeader` and `CardHeader size=compact` (audit 2.7). Add a `pinPrimary` option for the phone bar (proposal).
- Call sites: 4 plus every web `PageHeader` (39).

## Today in code
- None found beyond the shared Button styles (see Button card).

Source: packages/ui/src/components/header-actions/. Preview is a static rendition of the target design.
