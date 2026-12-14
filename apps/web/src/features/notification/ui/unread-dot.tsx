import { cn } from "@bibi/ui";

export type DotUrgency = "unread" | "urgent";

/**
 * The unread dot's variants (tokens only): an ink dot, never red (red means danger) and never
 * pulsing. Urgent is said in the row's words, so both look the same. (`cva` is not a web
 * dependency, so the variants are a typed map.)
 */
export const UNREAD_DOT_VARIANTS: Record<DotUrgency, string> = { unread: "", urgent: "" };

export type UnreadDotProps = { label: string; urgency?: DotUrgency; className?: string };

/** The ink dot of something unread or urgent, with its meaning for screen readers. */
export function UnreadDot({ label, urgency = "unread", className }: UnreadDotProps) {
  return (
    <span
      className={cn(
        "relative block size-2 rounded-full bg-fg",
        UNREAD_DOT_VARIANTS[urgency],
        className,
      )}
    >
      <span className="sr-only">{label}</span>
    </span>
  );
}
