The same menu of actions as DropdownMenu, opened by right-click on a row or card.

## When to use
- A shortcut to a record's row actions for pointer users (Item used 29 times).

## When not to use
- As the only way to reach an action: touch has no right-click, so every item must also be in the row's "more" DropdownMenu.

## Anatomy and props
- `ContextMenu`, `ContextMenuTrigger`, `ContextMenuSub`, `ContextMenuContent`, `ContextMenuItem`, `ContextMenuSeparator` (Radix); items take icons and a `destructive` look.
- Consumer wraps the row or card in the trigger and lists the actions.

## Target design
- Identical to DropdownMenu: `--bg`, 1px `--border`, `--radius-surface`, `--shadow-popover`, 36px items, `--bg-muted` active, destructive in `--danger-fg`.
- Opens at the pointer; Shift+F10 or the Menu key opens it from the keyboard.
- 375px: never shown; long-press is not used; the row's 44px "more" button opens the bottom action sheet.

## Unification
- Share `menu-styles.ts` with DropdownMenu so the two cannot drift. Keep the item set the same as the row's DropdownMenu.

## Today in code
- `context-menu.tsx` repeats the menu classes instead of importing `menu-styles.ts`; the brass `focus:bg-accent` look.

Source: packages/ui/src/components/context-menu/. Preview is a static rendition of the target design.
