import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";

export type SkeletonProps = ComponentProps<"div">;

/** Static quiet bar: no pulse, no shimmer. */
export function Skeleton({ className, ...props }: SkeletonProps) {
  return <div data-slot="skeleton" className={cn("rounded-md bg-muted", className)} {...props} />;
}
