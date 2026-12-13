A person's photo or initials in a circle, in five sizes.

## When to use
- Beside a name for an assignee, follower, member or comment author.

## When not to use
- For an organization or venue (use its wordmark or a letter tile). Guests have no personal data in Bibi, so no avatars for guests.

## Anatomy and props
- `Avatar` props: `name` (gives initials and `aria-label` with `role="img"`), `photoUrl`, `size` xs | sm | md (default) | lg | xl, Radix root props; or compose `AvatarImage` and `AvatarFallback`.
- `avatarVariants` (cva), `initialsOf({ name })` (up to two letters, upper case).

## Target design
- Circle; `--bg-emphasis` fill, `--fg` initials, Schibsted Grotesk 600; no border, no status ring.
- Sizes 20, 24, 32 (default), 64, 96px; initials at 9, 10, 12, 18, 24px. Photo fills with `object-cover`; falls back to initials if it fails.
- Inside a clickable row the row is the target (44px); a stand-alone avatar button gets a 44px hit area.
- Stack of followers: overlap by 8px with a 2px `--bg` ring and a `+3` count pill.

## Unification
- Keep as is, 7 call sites. Tokens only change (`bg-muted text-muted-foreground` to `--bg-emphasis` / `--fg`).

## Today in code
- `avatar.tsx`: `text-[0.5625rem]` and `text-[0.625rem]` arbitrary sizes (audit 3.4); `bg-muted text-muted-foreground`.

Source: packages/ui/src/components/avatar/. Preview is a static rendition of the target design.
