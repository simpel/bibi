A modal that asks for one decision; in the target it is only for confirmations.

## When to use
- Confirm an irreversible or costly action (delete, archive, send), and nothing else.

## When not to use
- For forms and edits: use a Sheet (small) or a page (large). Not for information (Alert) or choices (Popover).

## Anatomy and props
- `Dialog`, `DialogTrigger`, `DialogClose`, `DialogPortal`, `DialogOverlay`, `DialogContent`, `DialogHeader`, `DialogFooter`, `DialogTitle`, `DialogDescription`.
- `DialogContent` adds a close X with the localized label from `UiLabel name="close"`; `ConfirmDialog` / `ConfirmActionDialog` (web, 59) wrap it.
- Consumer provides title, description and the action buttons.

## Target design
- `--bg` panel, 1px `--border`, `--radius-surface`, `--shadow-popover`; overlay is the `.scrim` (40% ink).
- Title is Schibsted Grotesk 600 at 20px (not serif); description 14px `--fg-muted`; max width 480px.
- Footer: Cancel (secondary) then the action; the one primary or danger button is on the right (desktop).
- Focus is trapped; Escape closes; the first control is Cancel for destructive confirmations.
- 375px: width 100% minus 32px, centred; the footer stacks with the action on top, full width, 44px tall.

## Unification
- Keep, narrow its use: 71 files use Dialog today, many for create/edit forms that move to Sheet or pages (audit 6). `ConfirmDialog` and `ConfirmActionDialog` merge into one.

## Today in code
- `dialog.tsx:73` `font-serif text-2xl ... text-black dark:text-white` (serif heading, `dark:` variant).
- `dialog.tsx`: `bg-foreground/50` overlay, `shadow-lg`, `rounded-xl`.

Source: packages/ui/src/components/dialog/. Preview is a static rendition of the target design.
