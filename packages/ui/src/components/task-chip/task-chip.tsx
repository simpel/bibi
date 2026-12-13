import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";
import { AppLink } from "../app-link/app-link";
import { TASK_EDGE, TASK_ICON, taskTimeVariants, taskTitleVariants } from "../task-look/task-look";

export const taskChipVariants = cva(
  cn(
    TASK_EDGE,
    "inline-flex w-fit max-w-full min-w-0 items-center gap-1.5 rounded-full text-caption [&>svg]:size-3 [&>svg]:shrink-0 [&>svg]:text-fg-muted",
  ),
  {
    variants: {
      size: { default: "h-6 px-2.5", sm: "h-5 px-2" },
      /** Opens the task: a subtle ground on hover and the focus outline. */
      linked: {
        true: "outline-none hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
        false: "",
      },
    },
    defaultVariants: { size: "default", linked: false },
  },
);

export type TaskChipProps = Omit<ComponentProps<"span">, "title"> &
  Pick<VariantProps<typeof taskChipVariants>, "size"> & {
    /** Already formatted: "Thu 14:00". */
    timeLabel: string;
    title: string;
    /** Past its time and not done: the time in red text, never a red fill. */
    overdue?: boolean;
    done?: boolean;
    /** An app path: the chip links there. */
    href?: string;
  };

/**
 * An order card's next step in one line: the task icon, the due time, the title. A neutral
 * outline pill, never filled, so it never reads as part of the order's status colour.
 */
export function TaskChip({
  timeLabel,
  title,
  overdue = false,
  done = false,
  href,
  size,
  className,
  ...props
}: TaskChipProps) {
  const Icon = TASK_ICON;
  const body = (
    <>
      <Icon aria-hidden />
      <span className={taskTimeVariants({ overdue, done })}>{timeLabel}</span>
      <span aria-hidden className="text-fg-muted">
        ·
      </span>
      <span className={taskTitleVariants({ done })}>{title}</span>
    </>
  );
  const classes = cn(taskChipVariants({ size, linked: Boolean(href) }), className);
  if (href) {
    return (
      <AppLink href={href} data-slot="task-chip" className={classes}>
        {body}
      </AppLink>
    );
  }
  return (
    <span data-slot="task-chip" className={classes} {...props}>
      {body}
    </span>
  );
}
