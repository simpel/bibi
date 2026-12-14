A searchable list of commands or options with keyboard navigation (cmdk), used for the command palette and inside pickers.

## When to use
- Jump to a page or run a command from anywhere (Ctrl/Cmd+K) and in a combobox with many options.

## When not to use
- For a handful of fixed options (Select or DropdownMenu).

## Anatomy and props
- `Command`, `CommandDialog` (`title`, `description`, both read by screen readers), `CommandInput`, `CommandList`, `CommandEmpty`, `CommandGroup`, `CommandSeparator`, `CommandItem`, `CommandShortcut`.
- Consumer provides groups, items, their `onSelect` and the empty text.

## Target design
- In a `CommandDialog`: `--bg`, 1px `--border`, `--radius-surface`, `--shadow-popover`, 560px wide; search input with a 16px search icon and a bottom hairline.
- Group headings use `.t-label`; the highlighted item `--bg-muted` (selected rows in a picker use `--accent-subtle`); shortcuts in `--fg-muted` kbd style.
- Empty state: one muted sentence. Up/Down move, Enter runs, Escape closes.
- 375px: full-screen, search pinned at the top, 44px result rows, no shortcuts shown.

## Unification
- Keep (5 to 11 uses). Command inside a Dialog is the one case where a Dialog is not a confirmation: treat it as a Sheet on phones.

## Today in code
- `command.tsx`: `data-[selected=true]:bg-accent` (brass), `opacity-50` search icon, `text-xs` group headings; no hard-coded colours.

Source: packages/ui/src/components/command/. Preview is a static rendition of the target design.
