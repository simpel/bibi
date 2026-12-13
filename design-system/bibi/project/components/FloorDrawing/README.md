A room drawn to scale as an SVG plan: walls, a metre grid, fixed parts, tables, chairs, doors, windows and exits.

## When to use
- Showing or editing a dining or conference layout, and the reservation day's floor with the tables in use.

## When not to use
- Lists of tables or reservations: use rows. The floor is a visual surface, never the only way to read the data.

## Anatomy and props
- `FloorDrawing`: `widthCm`, `depthCm`, `outline: [x, y][]`, `fixed`, `elements: FloorDrawingElement[]`, `interactive`, `widthLabel` (e.g. "14 m"), `overlay` (selection box, ghost piece), `title` (accessible name); also `svg` props.
- `FloorDrawingElement`: `id`, `shape: RECT | ROUND | SEAT_ROW | ZONE | DOOR | WINDOW`, `xCm`, `yCm`, `rotationDeg`, `widthCm`, `depthCm`, `seats[]`, `label`, `fixed`, `keepClearCm`, `swingDeg`, `emergencyExit`, `name`, `tone: default | selected | warning | muted | ghost`.
- Parts: `FloorPiece`, `FloorOpening` (door/window with swing), `FloorExitZone` (no-block zone), `floorBodyVariants`.
- The caller computes geometry (core's floor geometry); the component only draws.

## Target design
- Strokes and fills from role tokens: walls `--fg`, pieces `--bg` with `--border-control` stroke, fixed parts `--bg-muted`, chairs `--bg-muted`, grid `--border-subtle`. Selected = `--accent` 2px stroke; warning = `--attention-fg` stroke plus an icon and words in the panel; muted and ghost 50%.
- Exits keep the safety convention in `--success-fg`, with the no-block zone as `--success-subtle`; zones are `--accent-subtle`.
- Labels 12px sans on pieces; names are in an accessible list beside the plan. Focus 2px `--focus` on interactive pieces; keyboard moves by arrow keys.
- 375px: the default is the list of tables and reservations, with a segmented control List / Floor. The floor opens pannable and pinch-zoomable with a 44px tap target per table (invisible hit area); editing the layout is desktop only.

## Unification
- Keep one drawing component for layouts and the day floor (5 call sites). Use the shared selection and warning tokens, not local ones.

## Today in code
- `floor-drawing.tsx:38-50` `stroke-primary` for zones and selection (blue on non-actions for zones); dashed zone stroke; `fill-warning/20`; two arbitrary `text-[24px]` sizes (SVG units).
- `floor-exit-zone.tsx:25,29` and `floor-opening.tsx:37` green exits (keep, use the token).
- `features/reservation/lib/pick-colors.ts` `border-l-chart-N` identity edges on table cards (stripes).

Source: packages/ui/src/components/floor-drawing/. Preview is a static rendition of the target design.
