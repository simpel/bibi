import { ClockIcon, OctagonAlertIcon, TriangleAlertIcon } from "lucide-react";
import { cn } from "../../lib/cn";
import { Badge } from "../badge/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "../tooltip/tooltip";
import type { CardIssue } from "./booking-tone";

export type IssueBadgeProps = {
  issue: CardIssue;
  className?: string;
  /** Only the icon, for tight places (a compact card's header); the words move into the tooltip. */
  iconOnly?: boolean;
};

/**
 * The card's one attention badge, in words: danger with a stop sign when it blocks, attention
 * with a triangle (or a clock for a preliminary hold) when it needs fixing.
 */
export function IssueBadge({ issue, className, iconOnly }: IssueBadgeProps) {
  const error = issue.level === "error";
  const Icon = error ? OctagonAlertIcon : issue.icon === "clock" ? ClockIcon : TriangleAlertIcon;
  const badge = (
    <Badge
      tone={error ? "danger" : "attention"}
      className={cn(
        "min-w-0 max-w-full gap-1",
        (issue.detail || iconOnly) && "cursor-help",
        iconOnly && "px-1",
        className,
      )}
      {...(issue.detail || iconOnly ? { tabIndex: 0 } : {})}
      {...(iconOnly ? { "aria-label": issue.label } : {})}
    >
      <Icon aria-hidden />
      {iconOnly ? null : <span className="truncate">{issue.label}</span>}
    </Badge>
  );
  if (!issue.detail && !iconOnly) return badge;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{badge}</TooltipTrigger>
      <TooltipContent className="max-w-64">
        {iconOnly ? [issue.label, issue.detail].filter(Boolean).join(". ") : issue.detail}
      </TooltipContent>
    </Tooltip>
  );
}

export type OneIssueInput = { issues?: readonly CardIssue[] | undefined };

/**
 * A card shows at most one attention badge: the first that blocks, else the first to fix. Any
 * others are named in its tooltip, so nothing is lost.
 */
export const oneIssue = ({ issues }: OneIssueInput): CardIssue | null => {
  if (!issues?.length) return null;
  const first = issues.find((issue) => issue.level === "error") ?? issues[0];
  if (!first) return null;
  const others = issues.filter((issue) => issue !== first).map((issue) => issue.label);
  if (!others.length) return first;
  return { ...first, detail: [first.detail, ...others].filter(Boolean).join(". ") };
};
