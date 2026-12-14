The one place a record is archived or deleted: last on its page, always looking the same, one row per action.

## When to use
- Last section of a record's detail page (or its last tab) for archive, delete and similar irreversible actions.

## When not to use
- For an everyday action or a bulk action in a list. Never put a primary button here.

## Anatomy and props
- `DangerZone` (`section`) props: `title` (the same words on every page), `className`, section props; children are `DangerZoneRow`s.
- `DangerZoneRow` props: `title`, `description` (one or two short sentences), `action` (the button that opens its confirm dialog).

## Target design
- Heading is an `h2` in Schibsted Grotesk 600 (not serif) in `--danger-fg`.
- Box: 1px `--border` hairline (`--radius-surface`), rows divided by `--border-subtle`, flat, no tint, no shadow.
- Action is `btn-danger-outline` (red text on white), never a solid red button; the confirm dialog holds the solid danger button.
- 375px: description above, action full width and 44px tall under it.

## Unification
- Keep, restyle (audit 2.3: "a deliberate pattern"). 4 call sites. `ConfirmDialog` / `ConfirmActionDialog` (59) remain the confirmations.

## Today in code
- `danger-zone.tsx`: `<h2 className="text-xl text-destructive">` (serif via base h2) and `border-destructive/40` with `divide-destructive/20`.
- Row padding `p-4` and `text-sm`; buttons are 32-36px tall (under 44px on touch).

Source: packages/ui/src/components/danger-zone/. Preview is a static rendition of the target design.
