import { ClockIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

export type LiveBorderProps = { className?: string; children?: ReactNode };

/**
 * @deprecated Cards no longer ring or pulse while they happen (design decision "Fewer features
 * per page"); "now" is the status badge or a `LiveBadge` caption. Renders its children as they
 * are and draws nothing; kept so callers still compile.
 */
export function LiveBorder({ children }: LiveBorderProps) {
  return children ?? null;
}

export type LiveBadgeProps = { label: string; className?: string };

/** "Now" beside a card's icons: a plain muted caption with a clock, no pill and no motion. */
export function LiveBadge({ label, className }: LiveBadgeProps) {
  return (
    <span
      data-slot="live-badge"
      className={cn(
        "inline-flex items-center gap-1 text-caption text-fg-muted tabular-nums",
        className,
      )}
    >
      <ClockIcon aria-hidden className="size-3.5 shrink-0" />
      {label}
    </span>
  );
}
