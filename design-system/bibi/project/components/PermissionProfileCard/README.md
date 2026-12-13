A read-only summary of a member's or API key's permissions: preset, overrides and what they can and cannot see.

## When to use
- On a member or API key page, above the editable permissions.

## When not to use
- Editing permissions: use the permissions form.

## Anatomy and props
- `PermissionProfileCard`: `presetTitle`, `preset`, `allowedTitle`, `allowed` (`string[]`), `deniedTitle`, `denied`, `noOverrides`, `effectiveTitle`, `features` (`PermissionFeatureRow[]`: `label`, `actions`), `hiddenTitle`, `hidden`, `footer`, `className`. All texts are translated by the caller.
- `PermissionChipList`: `title`, `chips`, `tone` `neutral | allow | deny`; renders nothing when empty.

## Target design
- A flat `Card` (padding 16). Section titles `.t-label`. Chips are `Badge`: neutral for effective access, `info` (pale blue) for added, `danger` (pale red) for denied, outline for hidden. Titles say what the chip means.
- No interactive chips; the footer link is `--accent-fg`.
- 375px: single column, chips wrap, link at the bottom.

## Unification
- Chips become `Badge tone=neutral|info|danger` (audit 2.1); the card becomes `Card padding=sm`. Call sites: 1 (PermissionChipList internal).

## Today in code
- permission-chip-list.tsx:4 own cva `rounded-md px-2 py-0.5 text-xs`; `:8` `bg-primary/10` for allow (blue on a non-action); `:28` `text-xs uppercase tracking-wide` instead of the label role.
- permission-profile-card.tsx:42 `shadow-none` override.

Source: packages/ui/src/components/permission-profile-card/. Preview is a static rendition of the target design.
