A prominent switch between a few whole views of one page, such as dashboards, each with an icon and a short line.

## When to use
- Two to five whole-page views reached by link, where a short description helps choose.

## When not to use
- Filters or panels inside one view: use Tabs.
- Primary navigation: use Sidebar.

## Anatomy and props
- `ViewSwitcher`: a `nav` (all `div`/nav props); items are links.
- `ViewSwitcherItem`: `label`, `description` (hidden on narrow screens), `icon`, `active` (sets `aria-current="page"`), `asChild` (the app's own link gets the classes).
- Exported cva: `viewSwitcherVariants`, `viewSwitcherItemVariants`, `viewSwitcherIconVariants`.

## Target design
- Track `--bg-muted`, radius `--radius-surface`. Item `--fg-muted`; active item `--bg` with 1px `--border`, ink text, icon chip `--accent-subtle` with `--accent-fg`.
- Hover lifts text to ink; focus 2px `--focus` ring. No shadows.
- 375px: description hidden, items keep 44px height and scroll sideways.

## Unification
- Becomes `Tabs variant="cards"` (audit 2.10); the item API stays. Call sites: 1.

## Today in code
- view-switcher.tsx:28 solid `bg-primary text-primary-foreground` icon chip on a non-action; `:15` `shadow-sm` on the active item; `:7` `bg-muted/60` opacity mix.

Source: packages/ui/src/components/view-switcher/. Preview is a static rendition of the target design.
