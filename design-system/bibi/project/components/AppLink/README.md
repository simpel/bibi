A router-agnostic link to an app page: a plain anchor that the app swaps for its own link, which adds locale and organization.

## When to use
- Linking to another page inside the app from a shared component (a name, an order number, a table cell).
- Wrapping triggers such as a hover card: every anchor prop and `ref` pass through.

## When not to use
- External links: use a plain `a` with `rel` and an external-link icon.
- Actions that change data: use `Button`.
- Navigation bars: use the Navigation components, which already render links.

## Anatomy and props
- `AppLinkProvider`: props `link` (ComponentType<AppLinkProps>), `children`. The web app supplies its router link once.
- `AppLink`: props = anchor props except `href`, plus `href: string` (an app path such as `/items/<id>`). Without a provider it renders a plain `a` (Storybook).
- Consumer provides: `href` and children; style comes from context (inline text link, row link).

## Target design
- Text link: `--accent-fg`, underline with 3px offset and 1px thickness; hover thickens the underline; visited is not coloured.
- Focus: 2px `--focus` outline with 2px offset. A link that wraps a whole row or card shows the surface hover (`--bg-subtle`) instead of an underline.
- At 375px: a link on its own line (contact phone, email) gets a 44px minimum height; inline links in running text keep their line height.
- Never blue on non-interactive text.

## Unification
- Keep as is (1 provider). It is infrastructure, not a visual component; the visual link style lives in the base type rules.

## Today in code
- None found (no classes in `app-link/app-link.tsx`).

Source: packages/ui/src/components/app-link/. Preview is a static rendition of the target design.
