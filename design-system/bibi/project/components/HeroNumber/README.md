An animated big figure with an optional label and status pill (number-flow); proposed for removal.

## When to use
- Nothing today: no call sites. If a single headline number is needed, use `MoneyNumberFlow` inside a StatCard or MoneyTotals.

## When not to use
- New work: do not add call sites.

## Anatomy and props
- `HeroNumber`: `value` (number), `label`, `unit`, `prefix`, `suffix`, `format` (Intl options), `locales` (default `sv-SE`), `size` `sm | md | lg | xl`, `statusBadge`, `numberClassName`.
- Also re-exports `NumberFlow`, `NumberFlowGroup`, `FlowMemory`; `MoneyNumberFlow` (`flow`, `format`, `lead`, `memoryKey`) is the used one (3 call sites).

## Target design
- If kept, the figure is Archivo Expanded `.t-figure-lg` (44/48) with tabular figures, label `.t-caption`, status a pale badge. Digits animate only for value changes and respect reduced motion.
- 375px: step down one size (36px).

## Unification
- Remove `HeroNumber` (audit 2.11, 0 uses); keep `MoneyNumberFlow`, `NumberFlowGroup` and `FlowMemory` under StatCard and MoneyTotals.

## Today in code
- hero-number.tsx:77 `text-black dark:text-white` (hard-coded ink, plus a dark: variant) and serif `font-light`.
- `:31` solid `bg-success/15 text-success` status chip (own badge).

Source: packages/ui/src/components/hero-number/. Preview is a static rendition of the target design.
