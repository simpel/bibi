The route-level loading indicator: today the Bibi wordmark breathing; in the target a quiet centred spinner with a label.

## When to use
- A whole route or panel has nothing to show yet (`loading.tsx`).

## When not to use
- For a section that streams in: use Skeleton or SectionSkeleton. Inside a control: use Spinner or Button `pending`.

## Anatomy and props
- `Loading` (span, `role="status"`) props: `label` (localized accessible name, required), `size` icon | sm | md | lg | xl | 2xl, span props.
- `LoadingSize` type. Wraps `Wordmark` (`initial` variant at `icon`) and animates its letters with GSAP.

## Target design
- Proposed (the audit leaves it open, simplest merge): Loading becomes a centred `Spinner` size lg with the label under it in `--fg-muted` 14px. No wordmark, no GSAP.
- Spinner stroke `--border` with a `--fg-muted` arc, one slow rotation; static under `prefers-reduced-motion`.
- Appears after a short delay (200ms) so quick loads do not flash.
- 375px: centred in the content area, above the tab bar.

## Unification
- Collapses into Spinner (audit 2.4: "if not, use a centred Spinner for route loading"). Call sites: `RouteLoading` and 4 `loading.tsx`. Removes the GSAP dependency from the bundle.

## Today in code
- `loading.tsx:1-8`: `gsap` and `@gsap/react` imported for one effect.
- `loading.tsx`: letters scale 0.9 to 1 forever (`repeat: -1`, `yoyo`), a breathing animation.

Source: packages/ui/src/components/loading/. Preview is a static rendition of the target design.
