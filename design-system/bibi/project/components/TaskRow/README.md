One task in a list: done toggle, task icon, time first, title and a muted line, the whole row opening the task.

## When to use
- Task lists: tasks page, an order's or customer's tasks, My work.

## When not to use
- A task on a timeline: `TaskCalendarMarker`. On a board: `KanbanCard` with `kind="task"`.
- A notification: `FeedItem`.

## Anatomy and props
- `TaskRow`: `timeLabel` (pre-formatted, time first), `title`, `meta`, `checked`, `overdue`, `onCheckedChange`, `disabled`, `checkboxLabel` (what a click does now), `href`, `onOpen`, `trailing`, `size: default | compact`; also `div` props.
- `TaskCheckbox`: `checked`, `onCheckedChange`, `disabled`, `label`, `className`. A ghost icon button with `aria-pressed`.
- `taskRowVariants` (`size`, `done`, `linked`) composes `TASK_EDGE`; time and title styles come from `TaskLook`.

## Target design
- No fill, `--border-control` hairline, `--radius-control`; hover `--bg-subtle` when linked. A task is told apart from an order by the clipboard icon, the time-first layout and the missing badge, not by a colour.
- Time: `--danger-fg` text when overdue (never a red fill); done = `--fg-muted`, title struck through. Checkbox icon `--fg-muted` open, `--success-fg` once done.
- Focus 2px `--focus`. Checkbox hit area 44px on touch (28px with a pointer). Trailing avatar or menu sits above the link.
- 375px: grid `checkbox / icon / text / trailing`, title wraps to two lines, meta truncates; compact only on desktop tables.

## Unification
- Keep as is, with `TaskChip` and `TaskCalendarMarker` sharing `TaskLook`. `TaskCheckbox` may reuse the shared `Checkbox` icon button. 2 call sites for `TaskRow`, 1 for `TaskCheckbox`.

## Today in code
- `task-row.tsx` `size-7` checkbox (28px, below 44px on touch); `text-muted-foreground/50` open check (low contrast).
- Done tint uses `text-task` (a separate task colour token, see `TaskLook`).

Source: packages/ui/src/components/task-row/. Preview is a static rendition of the target design.
