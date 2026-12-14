A date field: a button that shows the chosen day or span and opens a calendar; ranges add presets and a confirm button.

## When to use
- One date (`DateButton`): delivery day, valid until. A span (`DateRangeButton`): reporting period, availability window.

## When not to use
- Many dates at once or a visible month: use `Calendar` directly.
- A time of day: use `TimeInput`.

## Anatomy and props
- `DateButton`: props `value` (Date | undefined), `onChange`, `label` (the date already formatted), `placeholder`, `clearLabel`, `calendar` (`locale`, `weekStartsOn`, `disabled`), plus `id`, `disabled`, `aria-invalid`, `aria-describedby`.
- `DateRangeButton` / `DateRangePanel`: `range`, `presets` (`{ key, label, range }`), `onPick`, `validate`, `calendar`, `confirmLabel`, `clampDate`.
- `DatePickerTrigger`: the shared button (calendar icon, label or placeholder, tabular figures), props `label`, `placeholder`. Consumer provides formatted text and presets.

## Target design
- Trigger uses the Input frame with a 16px calendar icon; text 16px, tabular. Popover `--shadow-popover`, `--radius-surface`, `Calendar` inside; picking a day closes it. Ranges: presets on the left (top on phones), two months on desktop, one on phones.
- States as Select. Clear is a ghost button under the calendar.
- At 375px: a bottom sheet with one month, 44px day cells, presets as a horizontal chip row, Confirm pinned at the bottom.

## Unification
- Trigger moves from an outline `Button` to the shared input frame (ui-audit 2.5); stays two exports plus the shared trigger. 1 call site each.

## Today in code
- `date-picker/date-picker-trigger.tsx:24`: outline `Button` as trigger (`h-9`, `shadow-xs`, `text-sm`).
- `date-picker/date-range-panel.tsx`: `sm:w-32` preset column; presets are `ghost` `sm` buttons (32px).

Source: packages/ui/src/components/date-picker/. Preview is a static rendition of the target design.
