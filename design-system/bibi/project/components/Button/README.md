The action control: one primary per view, then secondary, ghost and danger, with an optional pending spinner and an icon-only form.

## When to use
- Every action: save, create, send, pay, confirm.
- One `primary` per view (pinned at the bottom on phones when the screen has a main action).
- Icon-only actions in toolbars and rows (always with `aria-label`, which doubles as the tooltip).

## When not to use
- Navigating to another page without side effects: use `AppLink` styled as a link, or `Button asChild` around it when it must look like a button.
- Choosing between views or filters: use Tabs or a segmented control.
- A solid blue fill on anything that is not an action.

## Anatomy and props
- `Button` and `buttonVariants` (cva). Props: native button props plus `variant` (default | destructive | outline | secondary | ghost | link | stripe | fortnox), `size` (default | sm | lg | xl | icon), `asChild`, `tooltip` (string | false), `pending`.
- Consumer provides: `children` (label and Lucide icon), `onClick` or `type="submit"`, `aria-label` for icon buttons.
- `pending` disables the button and swaps its icon for a spinner (`data-spinner`); a button without an icon only disables.

## Target design
- Roles: primary = `--accent` / `--on-accent`, hover `--accent-hover`; secondary = `--bg` with `--border-control`; ghost = `--fg-muted` text, hover `--bg-muted`; danger = `--danger` fill, or `danger-outline` (`--danger-fg` text) for the non-final step. Radius `--radius-control`. No shadow.
- Height `--control-height` (36px) with a fine pointer, `--target-touch` (44px) on `pointer: coarse`, so no `lg`/`xl` sizes. Sizes: default, `sm` (32px), `icon`, `icon-sm`.
- States: hover darkens or tints one step; focus is the shared 2px `--focus` outline with 2px offset; disabled is 45% opacity, not clickable; pending shows a 16px spinner.
- At 375px: primary buttons go full width in a pinned bottom bar; secondary sits beside it or above; nothing under 44px high.

## Unification
- Becomes the one Button of the system: variants primary / secondary / ghost / danger / link; 371 call sites, so keep the `default`/`outline`/`destructive` names as aliases during migration.
- Remove `stripe` and `fortnox` brand variants (ui-audit 2.x; tokens.css:46-53): provider buttons become secondary with the provider's logo inside.
- Add `icon-sm` and `icon-xs` sizes: 31 of 79 `size="icon"` call sites override to size-6/7/8 through className (ui-audit 3.7).
- Drop `lg` and `xl`; the touch target rule replaces them (ux-audit 6.1, point 7).

## Today in code
- `button/button.tsx:9`: `ring-offset-background` focus ring on the old `ring-ring` token (59 uses system-wide vs 2 shadcn v4 rings).
- `button/button.tsx:13-22`: `shadow-xs` on default, destructive, outline, stripe and fortnox; content controls carry no shadow.
- `button/button.tsx:20,22`: provider brand variants `bg-brand-stripe`, `bg-brand-fortnox`.
- `button/button.tsx:25-29`: fixed `h-9` / `size-9`, no 44px touch height (every staff button is 32-36px, ux-audit).

Source: packages/ui/src/components/button/. Preview is a static rendition of the target design.
