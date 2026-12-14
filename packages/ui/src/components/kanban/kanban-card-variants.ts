import { cva } from "class-variance-authority";
import { TASK_EDGE } from "../task-look/task-look";

/**
 * An order card is a flat filled card with a subtle edge; a task card is never filled, a control
 * hairline (`TASK_EDGE`) with a clipboard icon, so a task is never mistaken for an order (ADR 0120).
 */
export const kanbanCardVariants = cva("min-w-0 rounded-xl p-3 text-card-foreground outline-none", {
  variants: {
    kind: { order: "border border-border-subtle bg-card", task: TASK_EDGE },
  },
  defaultVariants: { kind: "order" },
});
