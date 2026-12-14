One answer among several shown as cards, such as a package or a one-off: a pressed toggle button.

## When to use
- Choosing one option where each needs a title and a line of explanation (package vs custom).

## When not to use
- Long lists or short labels: use Select or a segmented control.
- Several options at once: use checkboxes.

## Anatomy and props
- `ChoiceCard`: `title` (ReactNode), `selected` (sets `aria-pressed`), children (the explanation), all `button` props including `disabled`.
- Exported cva: `choiceCardVariants`.

## Target design
- A `Card interactive selected`: `--bg`, 1px `--border-subtle`; hover `--bg-subtle`; selected `--accent` border plus a check badge (selection is never colour alone). Focus 2px `--focus`; disabled 45% opacity.
- Title 15px 600, body 14px `--fg-muted`. Min height 44px.
- 375px: one per row, full width.

## Unification
- Becomes a thin preset of `Card asChild interactive selected` (audit 2.2). Call sites: 2.

## Today in code
- choice-card.tsx:9 `border-primary bg-accent` for selected; legacy `bg-accent` is a grey hover token, not the new `--accent`.

Source: packages/ui/src/components/choice-card/. Preview is a static rendition of the target design.
