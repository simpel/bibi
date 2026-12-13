The container surface: flat by default, with optional padding, elevation, selected and interactive states.

## When to use
- Grouping related content or a record summary on a page.
- Whole-card links and selectable cards (with `interactive`, `selected`).

## When not to use
- A card inside a card: use a hairline divider or `flush`.
- A section of a page: use a band; public pay/book pages have no card frame.

## Anatomy and props
- `Card`, `CardHeader`, `CardAction` (right of the title row from `md`, under it on phones), `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`; all take `div` props.
- Consumer provides the content; actions usually `HeaderActions`.

## Target design
- Flat: `--bg`, 1px `--border-subtle`, `--radius-surface`, no shadow. Padding `none | sm (16) | md (20)`, default 20 (16 on phones).
- `elevation="raised"` adds `--shadow-popover` and `--border` for floating or pinned cards only. `interactive`: hover `--border` + `--bg-subtle`, focus 2px `--focus`. `selected`: `--accent` border (absorbs ChoiceCard).
- Title is sans 600 (`.t-subheading`), not serif; `CardHeader size="compact"` absorbs CompactCardHeader.

## Unification
- Merge variants per audit 2.2: ChoiceCard, CompactCardHeader, StatCard, StepSection, CapabilityDisplay `card`, PermissionProfileCard, SetupTargetCard and OrderDayCard build on this Card. A codemod drops the 96 `shadow-none` overrides (of 116 web uses, 115 files).

## Today in code
- card.tsx:10 `shadow-sm` default (96 of 116 call sites pass `shadow-none`); `rounded-xl`, `bg-card` legacy tokens.
- card.tsx:50 `CardTitle` is serif `text-xl leading-none`; `p-6` hard-coded in header, content and footer (many sites override to `px-4`, `p-4`, `p-0`).

Source: packages/ui/src/components/card/. Preview is a static rendition of the target design.
