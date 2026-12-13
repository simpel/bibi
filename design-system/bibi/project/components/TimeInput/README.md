A 24-hour time field typed with the keyboard: 930, 9:30 and 0930 all become 09:30, and the arrow keys step it.

## When to use
- Start and end times of lines, sittings and opening hours.

## When not to use
- Dates: use `DatePicker`.
- Durations or counts: use `Input type="number"`.

## Anatomy and props
- `TimeInput`: props `value` (`HH:mm` or the raw text while invalid), `onValueChange`, `stepMinutes` (default 15), `width` (auto | full; auto is 112px), plus input props. Parsing in `time-text.ts`.
- Consumer provides: value, `onValueChange`; the form flags text that is not yet a time. No native time picker.
- On blur the typed text is normalised; ArrowUp/ArrowDown move by `stepMinutes`.

## Target design
- `InputGroup` with a 16px clock addon, tabular figures, placeholder `hh:mm`; frame and states as Input.
- Pairs read "08:30 – 16:00" with an en dash between two fields; the end field flags a time before the start.
- At 375px: two time fields sit side by side (each `width="full"` in a half column), 44px high, numeric keypad via `inputMode="numeric"`.

## Unification
- Becomes `InputGroup` + addon + `time-text.ts` (ui-audit 2.5); web `time-field.tsx` joins `TextField kind="time"`. 1 call site.

## Today in code
- `time-input/time-input.tsx:16`: copied wrapper in a cva (`h-9`, `shadow-xs`, `ring-offset` focus-within ring).
- `time-input/time-input.tsx:93`: `text-sm`.

Source: packages/ui/src/components/time-input/. Preview is a static rendition of the target design.
