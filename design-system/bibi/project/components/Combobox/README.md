A searchable single choice: a trigger that opens a popover with a search box and a filtered list.

## When to use
- Long lists or records the user must find by typing: contacts, venues, items, link fields (3 call sites, plus `LinkControl`).

## When not to use
- Fewer than about ten fixed options: use `Select`.
- Free text that may not be on the list: use `Input` with suggestions.

## Anatomy and props
- `Combobox`: props `options` (`ComboboxOption[]`, optionally grouped by `combobox-groups.ts`), `value`, `onValueChange(value)`, `placeholder`, `searchPlaceholder`, `emptyText` (all required, localised by the caller), `disabled`, `className`, `id`, `aria-invalid`, `aria-describedby`.
- Internals: `ComboboxList`, `ComboboxItem` over `Command` in a `Popover` as wide as the trigger. Consumer provides the options and strings.

## Target design
- Trigger is the Input frame with a chevron-pair icon (today an outline `Button`); popover `--shadow-popover`, `--radius-surface`; search row on top with a 1px `--border-subtle` under it; items 36px (44px on touch), selected has a tick.
- States as Select; empty result shows `emptyText` in `--fg-muted`.
- At 375px: opens as a full-screen sheet with the search field focused and a Close action; the keyboard never covers the list.

## Unification
- Trigger moves to the shared input frame instead of an outline `Button` (ui-audit 2.5); stays the one searchable select.

## Today in code
- `combobox/combobox.tsx:47`: `Button variant="outline"` as trigger (inherits `shadow-xs`, `h-9`, wrong text size); `:56` `opacity-50` icon.

Source: packages/ui/src/components/combobox/. Preview is a static rendition of the target design.
