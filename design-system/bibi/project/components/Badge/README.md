The one pill for statuses, counts and tags: a pale tinted pill per tone, with an optional dot or icon.

## When to use
- Show a record's status (one per record), an attention flag (at most one more), a count or a short tag.
- Never for a state or status: those are standalone, a colour dot plus the name (`StatusBadge`). A badge is only a count or an attention flag.

## When not to use
- For an action: use Button. For a long sentence: use Alert.
- Never fill a badge with solid colour or the accent blue (counts that block or are overdue are the only solid danger case).

## Anatomy and props
- `Badge` (a `span`, or the child via `asChild`) takes `className` and span props.
- Today: `variant` `default | secondary | outline | destructive | success | warning`, and `hue` 1 to 5 (chart tokens).
- `badgeVariants` is the exported cva.
- Consumer provides the label as children and, for org statuses, the dot colour.

## Target design
- Props: `tone` neutral | info | success | attention | danger | org; `emphasis` subtle (default) | outline | solid (danger counts only); `leading` dot | icon.
- Subtle: `--*-subtle` background with `--*-fg` text, 24px high, `--radius-pill`, 12.5px/500.
- Org tone: outline badge (`--border`), the organization colour only in the 8px dot.
- Count: tabular figures, min width 22px.
- Interactive badge (link or button): 2px `--focus` outline, 2px offset. Touch: wrap in a 44px target, never grow the pill.
- One status per record (standalone, not a badge), plus at most one attention badge.
- 375px: truncate the label with an ellipsis, never wrap; keep the dot.

## Unification
- Becomes the single badge. `StatusBadge` is no longer a badge: a dot plus the name. `IssueBadge` = danger or attention with an icon plus tooltip. `MissingButton`, `PermissionChip` and `KanbanStatusChip` are built on it. `LiveBadge` is removed with LiveBorder.
- Migration: `variant` becomes `tone` (call sites use `outline` 30, `secondary` 28, `warning` 3, `success` 2, `destructive` 2; 75 Badge imports in all). `default` (solid primary) goes away. `hue` goes away; categories use the outline badge with a dot.
- Open in the audit, simplest merge proposed: `shape` is dropped; a badge is always a pill.

## Today in code
- `badge.tsx:12` default variant is solid `bg-primary`.
- `badge.tsx` uses `rounded-md px-2 py-0.5 text-xs`, `ring-[3px] ring-ring/50` focus (two focus-ring systems), and `hue` from chart tokens as identity colours.
- `nav-badge.tsx:27` forces solid `bg-destructive` for any nav count.
- `live-border.tsx:41` LiveBadge uses `text-[10px]` and a pulsing dot.

Source: packages/ui/src/components/badge/. Preview is a static rendition of the target design.
