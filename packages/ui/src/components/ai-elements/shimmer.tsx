import { Loader2Icon } from "lucide-react";
import type { ElementType } from "react";
import { cn } from "../../lib/cn";

export type ShimmerProps = { children: string; as?: ElementType; className?: string };

/**
 * AI Elements `Shimmer` for "thinking" and "running" states: static muted text with a spinner,
 * no shimmer or pulse (the name is kept for callers). The spinner stops under reduced motion.
 */
export function Shimmer({ children, as: Tag = "span", className }: ShimmerProps) {
  return (
    <Tag
      data-slot="shimmer"
      role="status"
      className={cn("inline-flex items-center gap-2 text-body-sm text-fg-muted", className)}
    >
      <Loader2Icon
        aria-hidden
        className="size-4 shrink-0 animate-spin motion-reduce:animate-none"
      />
      {children}
    </Tag>
  );
}
