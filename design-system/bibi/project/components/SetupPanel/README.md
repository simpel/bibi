The onboarding "first version" panel: the draft's item types and status path, selectable for comments; no call sites today.

## When to use
- Reviewing an assistant-drafted setup before it is saved.

## When not to use
- Editing statuses: use the order flow admin.

## Anatomy and props
- `SetupPanel`: `itemTypes` (`string[] | null`), `statuses` (`PathStatus[]`: `name`, `color`), `labels` (`SetupPanelLabels`: `empty`, `note`, `unsaved`, `sell`, `path`, `hint`), `selection` (`SetupSelection`: makes targets selectable, with `renderComment`).
- `SetupTargetCard`: `target`, `contentClassName`, `before`, `after`, children; a button with a comment popover when selectable.
- `StatusPath`: `statuses`, `label`; a read-only React Flow path (ADR 0045).

## Target design
- Cards are flat; selected = `--accent` border; focus 2px `--focus`. Status nodes show the organisation's colour as a dot and name, no frame. The unsaved marker is a standalone warning-coloured state. The comment box is a popover.
- Headings are sans h2 (600), not serif.
- 375px: the path renders as a vertical list, the comment box as a bottom sheet.

## Unification
- Remove `SetupPanel`, `SetupTargetCard` and `StatusPath` unless onboarding still needs them (audit 2.11, 0 uses; check first). If kept, build on `Card selected`.

## Today in code
- setup-panel.tsx:41 and :68 serif `text-black dark:text-white` headings.
- setup-target.tsx:14 `border-primary ring-2 ring-primary`; `:8` `shadow-none` override.

Source: packages/ui/src/components/setup-panel/. Preview is a static rendition of the target design.
