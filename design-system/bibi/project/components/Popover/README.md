A small floating panel opened by a click, for a short choice or a few fields next to its trigger.

## When to use
- A compact picker or quick edit that does not need a page (date, colour, a one-field edit).

## When not to use
- For confirmations (Dialog), long forms (Sheet or a page), or lists of commands (DropdownMenu).

## Anatomy and props
- `Popover` (Radix root), `PopoverTrigger`, `PopoverAnchor`, `PopoverContent` (`align` center, `sideOffset` 4), `PopoverHeader`, `PopoverTitle`, `PopoverDescription`.
- Consumer provides the body (fields, options) and its own Save.

## Target design
- `--bg`, 1px `--border`, `--radius-surface`, `--shadow-popover`, 288px wide, padding 16px. Title Schibsted 600 14px, description `--fg-muted`.
- Opens on click and Enter; Escape and outside click close it; focus moves in and returns to the trigger.
- 375px: width `min(288px, 100vw - 32px)`; anything with a form becomes a full-screen Sheet; controls are 44px.

## Unification
- Keep (audit 2.6, click primitive). 7 call sites; ColorPicker and date pickers sit on it.

## Today in code
- `popover.tsx`: `rounded-md border bg-popover p-4 shadow-md`; radius and shadow differ from the target surface radius, tokens renamed only.

Source: packages/ui/src/components/popover/. Preview is a static rendition of the target design.
