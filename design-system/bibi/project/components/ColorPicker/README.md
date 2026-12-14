A colour field: a button showing the swatch and hex code that opens a saturation and hue picker with a hex input.

## When to use
- Letting an organization choose the colour of a status, state or category (stored as data).

## When not to use
- Choosing between a few fixed colours: show a palette of `ColorSwatch` choices.
- Any app colour: those are tokens, never picked.

## Anatomy and props
- `ColorPicker`: props `value` (`#rrggbb` or ""), `onChange`, `placeholder`, `hexLabel` (accessible name of the hex input), `clearLabel` (adds a clear button for an optional field), plus button props.
- Built on `react-colorful` `HexColorPicker` and `HexColorInput` in a Popover; the trigger shows a 16px `ColorSwatch` or a dashed empty circle.
- Consumer provides: value, `onChange`, localised strings.

## Target design
- Trigger is a secondary button (Input frame), monospace hex. Popover 256px wide, `--shadow-popover`, `--radius-surface`; hex input uses the Input frame.
- The picked colour is data and only ever appears as a dot inside an outline badge or beside a label, never as a fill behind text. The default palette offers ten colours with checked contrast.
- At 375px: the popover becomes a bottom sheet; the palette row comes first, the free picker second.

## Unification
- Add a preset palette row above the free picker (the audit flags `#64748b` as the default org colour, ui-audit 3.1); trigger shares the input frame. 1 call site.

## Today in code
- `color-picker/color-picker.tsx:61`: `#000000` fallback colour.
- `color-picker/color-picker.tsx:68`: a hand-copied Input class string (`h-9`, `shadow-xs`, `rounded-md`) instead of `Input`.

Source: packages/ui/src/components/color-picker/. Preview is a static rendition of the target design.
