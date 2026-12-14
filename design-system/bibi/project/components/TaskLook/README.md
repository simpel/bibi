The shared look of a task: one icon, one outlined edge, and the time and title styles every task surface reuses. It is a `.ts` module with no component.

## When to use
- Building any surface that shows a task (`TaskRow`, `TaskChip`, `TaskCalendarMarker`, kanban task cards, calendar legend), so a task never looks like an order.

## When not to use
- Do not render it directly; import its constants and variants. Orders, bookings and notifications have their own looks.

## Anatomy and props
- The folder holds one file, `task-look.ts`, and no `.tsx`, story or preview source.
- `TASK_ICON`: the Lucide `ClipboardCheckIcon`, the same wherever a task shows. A task has no other shape.
- `TASK_EDGE`: the class string `border border-solid border-task bg-transparent`. Never filled, a solid hairline.
- `taskTimeVariants({ overdue, done })`: `shrink-0 tabular-nums`; overdue = medium weight danger text (never a red fill); done = muted; both = muted, normal weight.
- `taskTitleVariants({ done })`: `min-w-0 truncate`; done = muted and struck through.

## Target design
- Edge: `--border-control` hairline, transparent fill, `--radius-control`. Icon: `--fg-muted`. A solid edge is task; a dashed edge is reserved for soft holds on bookings.
- Time: tabular figures, `--danger-fg` when overdue; done `--fg-muted`, title line-through. Overdue is a word and colour on text only.
- States on consumers: hover `--bg-subtle` when linked, focus 2px `--focus`.
- The `--task` colour is dropped as a separate role in the target; tasks are neutral so blue stays for actions.

## Unification
- Keep as the single source for task styling; `TaskChip`, `TaskRow`, `TaskCalendarMarker` and the kanban task card must import from it. Internal, no direct call sites.

## Today in code
- `border-task` and `text-task` rely on a separate task colour token that the neutral palette does not have; map to `--border-control` and `--fg-muted`.
- `text-destructive` for overdue should be `--danger-fg`.

Source: packages/ui/src/components/task-look/. Preview is a static rendition of the target design.
