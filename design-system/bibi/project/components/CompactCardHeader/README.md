The header of a small card: a one-line title, one muted line under it and icon actions at the top right.

## When to use
- Pinned booking cards and pipeline cards, where space is tight.

## When not to use
- Full cards with several actions or a description: use `CardHeader`.

## Anatomy and props
- `CompactCardHeader`: `title`, `subtitle` (one muted line), `actions` (icon buttons; each card brings its own), `actionsInset` (right padding for the actions, default `pr-16`), `className`.

## Target design
- Title 14px 600 in `--fg`, subtitle `.t-caption` in `--fg-muted`; both truncate. Actions are ghost icon buttons, 32px on pointer devices, 44px on touch.
- No frame of its own; it sits in a flat `Card` with `--space-3` padding.
- 375px: same layout; actions wrap into a ⋯ menu if more than two.

## Unification
- Becomes `CardHeader size="compact"` (audit 2.2). Call sites: 1 (pinned card and pipeline card inside the package).

## Today in code
- compact-card-header.tsx:31 `text-[11px]` subtitle and `:28` `text-xs` title; should use the caption and body-sm roles.

Source: packages/ui/src/components/compact-card-header/. Preview is a static rendition of the target design.
