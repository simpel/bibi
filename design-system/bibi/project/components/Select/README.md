A dropdown for choosing one value from a short fixed list.

## When to use
- Up to roughly ten options: status, layout, time zone, currency; inside forms and filters (35 call sites).

## When not to use
- A long or searchable list: use `Combobox`.
- Two or three visible options: use a segmented control or radios.
- Actions or navigation: use a menu.

## Anatomy and props
- `Select` (Radix Root: `value`, `onValueChange`, `disabled`), `SelectTrigger` (button; takes form aria props), `SelectValue` (`placeholder`), `SelectContent`, `SelectItem` (`value`), `SelectGroup`, `SelectLabel`, `SelectSeparator`, `SelectScrollUpButton`, `SelectScrollDownButton`.
- Consumer provides: items (text, optionally a `ColorSwatch` dot for organization colours), the placeholder.

## Target design
- Trigger uses the Input frame (`--bg`, 1px `--border-control`, `--radius-control`, 16px text) with a 16px chevron in `--fg-muted`. Menu: `--bg`, 1px `--border`, `--radius-surface`, `--shadow-popover`; item 36px high, selected item has a tick and `--accent-subtle`; highlighted `--bg-muted`.
- States: focus outline on the trigger, invalid border `--danger-fg`, disabled 45%.
- At 375px: trigger 44px; the list opens as a bottom sheet with 44px items instead of an anchored popover.

## Unification
- Trigger shares `inputFrameVariants` with Input, DatePickerTrigger and Combobox (ui-audit 2.5). Keep as is otherwise.

## Today in code
- `select/select.tsx:21`: `h-9`, `text-sm`, `shadow-xs`, `rounded-md` trigger.
- `select/select.tsx:46`: content `shadow-md` (should be `--shadow-popover`), `rounded-md`; `:77` item `rounded-sm`, `py-1.5`, `focus:bg-accent` (accent role is for interaction only).

Source: packages/ui/src/components/select/. Preview is a static rendition of the target design.
