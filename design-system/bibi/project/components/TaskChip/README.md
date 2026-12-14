An order card's next step in one line: task icon, due time, title, drawn as an outline chip and never filled.

## When to use
- On an order or booking card to show the next open task.
- Link it to the task when `href` is set.

## When not to use
- For a status or count: use Badge. For a list of tasks: use list rows.

## Anatomy and props
- `TaskChip` props: `timeLabel` (already formatted, "Thu 14:00"), `title`, `overdue`, `done`, `href`, `size` default | sm, plus span props.
- `taskChipVariants` (cva: `size`, `linked`).
- Uses `TASK_EDGE`, `TASK_ICON`, `taskTimeVariants`, `taskTitleVariants` from task-look; `AppLink` when linked.

## Target design
- 1px `--border` outline, `--radius-pill` to match Badge, transparent fill; icon in `--fg-muted`.
- Time in `--fg`; overdue turns the time text to `--danger-fg`, never a red fill. Done: title `--fg-muted` with line-through.
- Linked: hover `--bg-subtle`, 2px `--focus` outline offset 2px.
- Product rule kept: outline only, so it never reads as part of the order's status colour.
- 375px: truncate the title with an ellipsis, keep icon and time; the card row is the 44px target when linked.

## Unification
- Keep separate (audit 2.1), built on the same pill base as Badge (height 24px, pill radius). 1 call site.

## Today in code
- `task-chip.tsx`: `rounded-md`, `text-xs`, `hover:bg-accent/40` (brass accent hover); uses `ring-ring` focus; fine otherwise.
- `task-look` `TASK_EDGE` carries the task colour; check it resolves to a role token.

Source: packages/ui/src/components/task-chip/. Preview is a static rendition of the target design.
