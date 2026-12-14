A menu of actions opened from a button, usually the "more" button of a row or a header.

## When to use
- A short list of related actions on a record (Edit, Copy link, Archive) or a few checkable options.

## When not to use
- For navigation (use Tabs or the sidebar), for a choice in a form (Select), or for filters with many options (Popover).

## Anatomy and props
- `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuGroup`, `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuCheckboxItem`, `DropdownMenuLabel`, `DropdownMenuSeparator`, plus the submenu parts in `dropdown-menu-sub.tsx`.
- `DropdownMenuItem` props: `destructive`, Radix item props. Shared styles in `menu-styles.ts` (`MENU_CONTENT_CLASS`, `menuItemClass`, `MENU_SEPARATOR_CLASS`).
- Consumer provides the items and their handlers.

## Target design
- Panel `--bg`, 1px `--border`, `--radius-surface`, `--shadow-popover`, padding 4px; items 36px (desktop), 14px text, 16px icon in `--fg-muted`.
- Active or focused item `--bg-muted`; destructive item text `--danger-fg`; separators `--border-subtle`; labels in `.t-label`.
- Checkbox item shows a check at the left. Keyboard: arrows, Enter, Escape.
- Below 768px the panel is a bottom sheet: pinned to the bottom edge, full width, rounded top corners, a grab handle, rows at least 44px, padded by the safe-area inset. It closes on select, on a tap outside and on Escape; arrows and screen readers work as on desktop. A submenu opens as a second sheet over the first. Desktop is unchanged.

## Unification
- Share `menu-styles.ts` with ContextMenu so both are one look (audit: Item 46 uses). 13 menus.

## Today in code
- `menu-styles.ts`: `focus:bg-accent focus:text-accent-foreground` (brass accent), `rounded-sm px-2 py-1.5`, `-mx-1 my-1 h-px bg-border`.
- `menu-styles.ts` rows are about 32px tall (under 44px on touch).

Source: packages/ui/src/components/dropdown-menu/. Preview is a static rendition of the target design.
