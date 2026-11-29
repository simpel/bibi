import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";

export const progressRingVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center",
  {
    variants: {
      size: {
        sm: "size-7 text-[0.625rem]",
        md: "size-10 text-xs",
      },
    },
    defaultVariants: { size: "sm" },
  },
);

export type ProgressRingProps = Omit<ComponentProps<"span">, "children"> &
  VariantProps<typeof progressRingVariants> & {
    /** Done so far, 0 to `total`. */
    value: number;
    total: number;
    /** Shown in the middle, e.g. "5/11"; nothing when absent. */
    label?: string;
  };

const RADIUS = 15.5;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * A circle that fills clockwise as `value` nears `total`, with an optional short label inside.
 * Decorative: the caller names it (an `aria-label` on the button around it).
 */
export function ProgressRing({
  value,
  total,
  label,
  size,
  className,
  ...props
}: ProgressRingProps) {
  const share = total > 0 ? Math.min(Math.max(value / total, 0), 1) : 0;
  return (
    <span
      data-slot="progress-ring"
      aria-hidden="true"
      className={cn(progressRingVariants({ size }), className)}
      {...props}
    >
      <svg aria-hidden="true" viewBox="0 0 36 36" className="absolute inset-0 size-full -rotate-90">
        <circle cx="18" cy="18" r={RADIUS} fill="none" strokeWidth="3" className="stroke-muted" />
        <circle
          cx="18"
          cy="18"
          r={RADIUS}
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - share)}
          className="stroke-primary transition-[stroke-dashoffset] duration-500 motion-reduce:transition-none"
        />
      </svg>
      {label ? (
        <span className="relative font-medium tabular-nums leading-none">{label}</span>
      ) : null}
    </span>
  );
}
