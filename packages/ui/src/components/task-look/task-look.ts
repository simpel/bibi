import { cva } from "class-variance-authority";
import { ClipboardCheckIcon } from "lucide-react";

/** The one icon of a task, the same wherever a task shows. A task has no shape (ADR 0120). */
export const TASK_ICON = ClipboardCheckIcon;

/**
 * A task's surface: never filled, a solid control hairline; no task hue, so blue stays for
 * actions. Dashed is reserved for soft holds on calendar bars.
 */
export const TASK_EDGE = "border border-solid border-control bg-transparent";

/** The task icon's colour wherever a task shows: muted ink, never a hue. */
export const TASK_ICON_TONE = "text-fg-muted";

/** The time a task leads with: red text when overdue (never a red fill), muted once done. */
export const taskTimeVariants = cva("shrink-0 tabular-nums", {
  variants: {
    overdue: { true: "font-medium text-danger-fg", false: "" },
    done: { true: "text-fg-muted", false: "" },
  },
  compoundVariants: [{ overdue: true, done: true, className: "font-normal text-fg-muted" }],
  defaultVariants: { overdue: false, done: false },
});

/** A done task's words: struck through and muted. */
export const taskTitleVariants = cva("min-w-0 truncate", {
  variants: { done: { true: "text-fg-muted line-through", false: "" } },
  defaultVariants: { done: false },
});
