A small spinning ring that says something is on its way, used inside a control or beside a label.

## When to use
- In a pending button instead of its icon, or next to a short "Loading" label inside a section.

## When not to use
- For a section that streams in (Skeleton) or a whole route (use a large Spinner through Loading).

## Anatomy and props
- `Spinner` (Lucide `Loader2Icon`, `role="status"`) props: `label` (localized accessible name, required), svg props, `className` (default `size-4 animate-spin`).

## Target design
- 16px ring (20px and 28px larger), stroke `currentColor` with a `--border` track so it follows the parent text colour; 1.5px weight.
- One rotation per 1.1s, linear; stops under `prefers-reduced-motion` (the label stays).
- In a button it replaces the icon and the button keeps its width and is disabled.
- 375px: same size; in a 44px button stays 16px.

## Unification
- Keep. 6 direct call sites plus `Button pending`. Also becomes the route loading indicator (see Loading).

## Today in code
- `spinner.tsx`: `animate-spin` (allowed). `animate-spin` appears 8 times; none to fix.

Source: packages/ui/src/components/spinner/. Preview is a static rendition of the target design.
