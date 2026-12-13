Switches between a few panels of one page, as line tabs or a segmented control.

## When to use
- Record pages (order, item) as line tabs; at most 5.
- Filters and two or three view modes as a segmented control.

## When not to use
- More than 5 destinations: restructure, or use Sidebar.
- Whole-page views with descriptions: use the cards presentation (ViewSwitcher, see Unification).

## Anatomy and props
- `Tabs` (Radix root: `value`, `onValueChange`), `TabsList` (`variant` `pill | line`), `TabsTrigger` (`variant`, `value`), `TabsContent` (`value`).
- Exported cva: `tabsListVariants`, `tabsTriggerVariants`.
- Consumer supplies the triggers and panels, or links for page navigation.

## Target design
- Line: `.tabs` with `--border-subtle` rule, active tab ink text with a 2px `--accent` underline; inactive `--fg-muted`. Segmented (rename of `pill`): `--bg-muted` track, selected `--bg` with a 1px `--border`, no shadow.
- Hover ink text; focus 2px `--focus` ring inside the tab; disabled 45% opacity.
- 375px: tabs keep 44px height and scroll sideways, with at most 5 tabs; a segmented control suits 2 to 3 labels and fills the width.

## Unification
- One `Tabs` with `variant` `line | segmented | cards`, absorbing `ViewSwitcher`, web `PageTabNav`, `read-filter-tabs` and `ButtonGroup` filters (audit 2.10). The merged `RecordTabs` enforces 5 tabs in `check:structure` (UX 6.2 C). Call sites: 8.

## Today in code
- tabs.tsx:47 `data-[state=active]:shadow-sm` on pill; `:48` `data-[state=active]:text-primary` (blue text for the current tab; target is ink text, blue indicator).

Source: packages/ui/src/components/tabs/. Preview is a static rendition of the target design.
