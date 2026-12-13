One row of a feed: the subject's icon, a one-line title, a muted meta line and an optional marker; the whole row links.

## When to use
- Notifications, the Needs you list and similar feeds where each row opens a record.

## When not to use
- Tasks with a done toggle: `TaskRow`. Records in a table: `DataTable` (phone list rows).

## Anatomy and props
- `FeedItem`: `icon: LucideIcon`, `href`, `title`, `meta`, `emphasis` (unread or to act on: bold title), `muted` (dealt with), `marker` (end of the title line, e.g. the unread dot), `tone: default | warning | destructive` (icon circle), `action` (icon button over the row end), `onClick`, `className`.
- The `action` sits outside the link, appears on hover or focus, and is always visible on touch.

## Target design
- Row: `--radius-control`, hover `--bg-subtle`, focus 2px `--focus`; the icon in a 28px pale circle (`--bg-muted` / `--attention-subtle` + `--attention-fg` / `--danger-subtle` + `--danger-fg`). Muted rows use `--fg-muted`.
- Unread = bold title plus an ink (`--fg`) dot marker, not a red or blue dot, with no ping animation. Meta in `.t-caption` with tabular numbers.
- 375px: min height 64px (a `list-row`), the dismiss action always visible at 44px, title up to two lines.

## Unification
- Becomes the phone list-row pattern shared with `DataTable` and `TaskRow` (audit §2): same icon/title/meta/trailing grid. 2 call sites. The 28px circle icon stays here, not in `Badge`.

## Today in code
- `feed-item.tsx` tones use `bg-warning/15 text-warning-foreground` (amber as text, ~2:1) and `bg-destructive/10`.
- `apps/web/src/features/notification/ui/unread-dot.tsx:13` `animate-ping`; `notification-bell.tsx:34` `animate-wiggle`; `notification-sheet.tsx:46` `border-l-4 border-l-primary`.

Source: packages/ui/src/components/feed-item/. Preview is a static rendition of the target design.
