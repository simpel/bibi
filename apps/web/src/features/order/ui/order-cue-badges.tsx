import type { MyWorkFlag } from "@bibi/core/schemas";
import { IssueBadge, oneIssue } from "@bibi/ui";
import { useFlagIssues } from "@/features/my-work/ui/my-work-flag";
import { useTentativeIssue } from "@/features/my-work/ui/use-tentative-issue";
import { useDateTimeFormat } from "@/lib/time/use-date-time-format";
import { useOrganizationTimeZone } from "@/lib/time/use-organization-time-zone";

export type OrderCueBadgesProps = {
  flags: readonly MyWorkFlag[];
  /** Every held line is preliminary: the amber clock badge. */
  tentative: boolean;
};

/** An order's flags, and preliminary, as the one red or amber badge of the pipeline card, after its title. */
export function OrderCueBadges({ flags, tentative }: OrderCueBadgesProps) {
  const dates = useDateTimeFormat();
  const timeZone = useOrganizationTimeZone();
  const flagged = useFlagIssues({ flags, timeZone, dates });
  const tentativeIssue = useTentativeIssue();
  // One attention badge per order; the others are named in its tooltip.
  const issue = oneIssue({ issues: tentative ? [...flagged, tentativeIssue] : flagged });
  if (!issue) return null;
  return <IssueBadge issue={issue} className="text-[10px]" />;
}
