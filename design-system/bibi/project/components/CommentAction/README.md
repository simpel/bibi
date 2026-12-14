The comments entry point of an order or line: a message icon with the count and an unread dot.

## When to use
- On order and line cards and rows (inline, with the count) and in the order header (icon button).

## When not to use
- The comment thread itself, or a generic notification dot.

## Anatomy and props
- `CommentAction`: `label` (accessible name and tooltip, e.g. "Comments (2, 1 new)"), `count`, `unread`, `href` (opens elsewhere) or `onClick` (opens in place), `look: inline | icon`, `className`.
- `inline` (default): ghost small button with the count, for rows and cards. `icon`: outline icon button without the count, beside other title-row buttons.
- Inside a linked card it stops the click from opening the card.

## Target design
- Icon `--fg-muted`, count tabular; hover `--bg-muted` with `--fg`. Unread: the count and icon take `--fg`, and a 8px `--fg` dot with a `--bg` ring sits on the icon (not red: red means danger). No animation.
- Focus 2px `--focus`. Tap target 44px on touch (28px visual with a pointer); the label always carries the unread count in words.
- 375px: only the `icon` look in the header; in rows the inline count remains and is 44px high.

## Unification
- Keep; reuse the shared `Button` ghost and the shared unread-dot with `FeedItem`. 3 call sites.

## Today in code
- `comment-action.tsx`: unread dot is `bg-destructive ring-background` (red for non-error); `h-7` button (28px).
- Label strings: `PinAction` in `cursor-hover` hard-codes English `aria-label`s, see `CursorHover`.

Source: packages/ui/src/components/comment-action/. Preview is a static rendition of the target design.
