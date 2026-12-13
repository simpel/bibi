Quiet grey bars that stand in for content while a section streams in.

## When to use
- `Skeleton` for the shape of one element; `SectionSkeleton` for a whole streamed page section (heading bar plus rows).

## When not to use
- For a whole route (use Loading) or inside a button (use Spinner). Do not show a skeleton for content that is already known.

## Anatomy and props
- `Skeleton` (div props): sized by the caller's `className`.
- `SectionSkeleton` props: `label` (read by screen readers, required), `rows` (default 3), div props. `role="status"`, `aria-busy`.

## Target design
- Fill `--bg-muted`, `--radius-xs` (heading bar) or `--radius-control` (rows); no border.
- Static: no pulse and no shimmer. Motion-free is the default; a very slow fade is the only allowed animation, off under `prefers-reduced-motion`.
- Match the real layout so nothing jumps: a 24px heading bar 192px wide, rows 40px high.
- 375px: rows full width; table skeletons render as list rows (two text bars and a pill).

## Unification
- Keep. `Skeleton` 6 call sites, `SectionSkeleton` 1: most deferred sections pick their own fallback (audit 6), so make `SectionSkeleton` the default `DeferredSection` fallback.

## Today in code
- `skeleton.tsx`: `animate-pulse rounded-md bg-muted` (pulse animation to remove). `animate-pulse` appears 5 times in the app.

Source: packages/ui/src/components/skeleton/. Preview is a static rendition of the target design.
