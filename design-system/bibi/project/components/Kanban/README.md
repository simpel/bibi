The pipeline board: orders and tasks as cards in the organization's own columns, moved by drag and drop or the keyboard.

## When to use
- Moving orders through the organization's statuses, grouped by pipeline phase (`pipeline` boards, `board:*`).
- Admins reshaping the flow in customize mode (`KanbanCustomizeBoard`).

## When not to use
- Reading or sorting many orders: use a `DataTable`.
- Anything without a column to move between.

## Anatomy and props
- `KanbanBoard<TCard>`: `columns: KanbanColumnData[]` (`id`, `title`, optional `zones`), `cards: TCard[]` (`id`, `columnId`, `zoneId`, `kind: order | task`, `title`), `renderCard`, `labels: KanbanLabels`, `onMove(move)`, optional `canDrop`, `renderSummary`, `renderFooter`, `onOpenCard`, `cardSurface`.
- `KanbanCard` (`id`, `children`, `onOpen`, `surface`, `kind`): the whole card is the drag handle; Enter opens, Space lifts.
- `KanbanColumn` / `KanbanColumnFace` (`column`, `count`, `emptyLabel`, `summary`, `footer`), `KanbanZone` for status drop targets in a phase.
- Customize: `KanbanCustomizeBoard` (`phases`, `statuses`, `flipped`, `labels`, `slots`, `onReorderPhases`, `onMoveStatus`, `onFlipEnd`), `KanbanStatusChip`, `KanbanFlip`.
- Announcements are passed as `KanbanLabels` (`pickedUp`, `movedOver`, `dropped`, `cancelled`).

## Target design
- Column: `--bg-subtle` lane, title in `.t-subheading`, count as a neutral count badge. The accepting column while dragging gets an `--accent-subtle` fill and `--accent` edge; non-accepting columns dim.
- Order card: flat, `--border-subtle` edge, no shadow. At most one status badge (organization colour as a dot in an outline badge) and at most one attention badge (amber or red pill). No dashed edge, no ring, no legend. Task card: no fill, `--border-control` hairline, clipboard icon (see `TaskLook`).
- Focus 2px `--focus`; the lifted card uses `--shadow-popover` (it floats).
- 375px: a segmented control of statuses (max 5, "More" beyond) shows one column as a list of cards; drag is replaced by "Move to" in the card menu. Primary Create is pinned at the bottom. Customize mode is desktop only.

## Unification
- `KanbanStatusChip` becomes the shared `Badge` with a grip and count.
- Card chrome follows the shared flat `Card`; order and task kinds stay one component.
- One `WorkspaceToolbar` replaces `board/ui/pipeline-toolbar.tsx`.

## Today in code
- `kanban-card-variants.ts`: `border bg-card shadow-sm` on order cards.
- `kanban-task-card.tsx` (2 arbitrary text sizes); `kanban-status-chip.tsx` own chip styling.
- `kanban-board.tsx:135` snap scroll is the only phone adaptation.
- `use-phase-flip-motion.ts` and `kanban-flip.tsx` 500 ms flip (keep, reduced-motion aware).

Source: packages/ui/src/components/kanban/. Preview is a static rendition of the target design.
