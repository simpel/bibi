import { cva } from "class-variance-authority";
import { cn } from "../../lib/cn";
import type { CalendarLine } from "../availability-calendar/calendar-types";

/** An issue on a card, said in words as a badge in its header: an error blocks, a warning needs fixing. */
export type CardIssue = {
  key: string;
  level: "error" | "warning";
  label: string;
  /** What it means and what to do, shown when the badge is hovered or focused. */
  detail?: string | undefined;
  /** A clock instead of the warning triangle: a preliminary (tentative) reservation. */
  icon?: "clock" | undefined;
};

/** What needs attention on a card: a block (red) or something to fix (amber). */
export type CardAttention = "error" | "warning" | null;

/**
 * The facts a booking or order card's surface shows (spec: home, Tone). The card stays flat with
 * its 1px edge; colour is the status badge's and, at most, one attention badge's (`IssueBadge`):
 * - `following` (the member only follows the order): no fill, the edge stays.
 * - `done` (over): muted text, no fade.
 * - `attention`: no longer drawn on the surface; it picks the one attention badge's tone (red when
 *   something blocks, amber when something needs fixing or the hold is only preliminary).
 * A card with no facts is the plain card.
 */
export type CardSurface = {
  following?: boolean;
  done?: boolean;
  attention?: CardAttention | undefined;
};

export const cardSurfaceVariants = cva("", {
  variants: {
    following: { true: "bg-transparent", false: "" },
    done: { true: "text-fg-muted", false: "" },
  },
  defaultVariants: { following: false, done: false },
});

export type AttentionOfInput = {
  issues?: readonly Pick<CardIssue, "level">[] | undefined;
  blocked?: boolean | undefined;
  /** Only a preliminary (soft) hold: it needs confirming or releasing. */
  tentative?: boolean | undefined;
};

/** Red when something blocks (an error issue, or a hard hold over a soft one), else amber. */
export const attentionOf = ({ issues, blocked, tentative }: AttentionOfInput): CardAttention => {
  if (blocked || issues?.some((issue) => issue.level === "error")) return "error";
  return issues?.length || tentative ? "warning" : null;
};

/** Every card's surface in one call: the following and done classes, and the attention level. */
export const cardSurfaceProps = ({ surface }: { surface?: CardSurface | undefined }) => ({
  attention: surface?.attention ?? null,
  className: cardSurfaceVariants({ following: surface?.following, done: surface?.done }),
});

/**
 * A table row's surface: muted text when over. Attention is the badge in the row's first cell,
 * never a stripe; a row has no fill to drop, so following shows nothing.
 */
export const rowSurfaceProps = ({ surface }: { surface?: CardSurface | undefined }) => ({
  className: cn(surface?.done && "text-fg-muted"),
});

export type SurfaceOfLineInput = { line: Pick<CalendarLine, "state" | "issues" | "blocked"> };

/** A calendar booking's surface: amber when only preliminary, red when blocked. */
export const surfaceOfLine = ({ line }: SurfaceOfLineInput): CardSurface => ({
  attention: attentionOf({
    issues: line.issues,
    blocked: line.blocked,
    tentative: line.state.hold === "soft",
  }),
});
