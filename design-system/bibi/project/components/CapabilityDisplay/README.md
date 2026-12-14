Read-only blocks that show an item's capabilities (price, booking length, setups, bundle, options) with an icon and label.

## When to use
- On an item page or picker preview to show what the item can do.

## When not to use
- Editing capabilities: use the item form.
- Order lines: use the line table.

## Anatomy and props
- `CapabilityDisplay`: `capability` (`PRICED`, `BOOKABLE`, `SETUPS`, `BUNDLE`, `CUSTOMISATIONS`), `title`, `rows` (`CapabilityRow[]`: `label?`, `value`), `children`, `icon`, `variant` `card | plain`, `density` `compact | comfortable`; renders nothing when empty.
- Specialised: `PricedDisplay` (`price`, `unit`, `vat`, `vatLabel`), `BookableDisplay` (`duration`), `BundleDisplay`, `CustomisationsDisplay`, `LayoutsDisplay`; `CAPABILITY_ICONS`.

## Target design
- `variant="card"` is a flat `Card padding=sm` (no shadow, hover border only if a link). Header: Lucide icon plus `.t-label` title. Figures sans 600, tabular; VAT is an outline badge.
- Row bullets are `--fg-subtle` dots; labels `--fg-muted`, values `--fg`.
- 375px: one column; plain variant inside existing cards.

## Unification
- The `card` variant becomes `Card padding=sm` (audit 2.2); the VAT chip and bullets use Badge and a neutral dot (audit 2.1, 3.7). Call sites: 1 each.

## Today in code
- capability-display.tsx:17 own card look `border-border/70 p-4 shadow-2xs`; `:74` `bg-primary/60` bullet; `:106` `text-[11px] uppercase tracking-wider` label.
- priced-display.tsx:44 own VAT chip `text-[11px]`.

Source: packages/ui/src/components/capability-display/. Preview is a static rendition of the target design.
