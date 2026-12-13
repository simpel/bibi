The staff app's tab bar on phones: four destinations and More, fixed to the bottom edge.

## When to use
- The app shell below 768px, and nowhere else. The sidebar takes over from tablet up.

## When not to use
- Switching parts of one page: use Tabs. Whole views of one page: use ViewSwitcher.
- Public pages (start page, booking page): they have their own header menu.

## Anatomy and props
- `BottomNav`: a fixed `nav` (all nav props) with a top border on `--bg`; pads for the safe-area inset; `md:hidden`.
- `BottomNavItem`: `icon`, `label`, `active` (sets `aria-current="page"`), `badge` (a count over the icon), `asChild` (the app's own link gets the classes). A button item (More) passes `aria-expanded` itself.
- Exported cva: `bottomNavItemVariants`.

## Target design
- Five tabs at most: My work, Calendar, Orders, Assistant, More. A tab the member cannot view is hidden, not disabled.
- Each tab is `h-appbar` (56px), above the 44px touch target: a 20px icon over a sans caption.
- Active tab in `--primary`; others `--fg-muted`, ink on hover. No fill, pill or indicator bar.
- More opens the full navigation as a bottom sheet and is lit on any page that is not a tab.
- The layout leaves `h-appbar` plus the inset under its content; toasts sit just above the bar.

Source: packages/ui/src/components/bottom-nav/. Preview mounts the real component.
