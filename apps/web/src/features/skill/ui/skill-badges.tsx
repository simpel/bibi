"use client";

import { StatusBadge } from "@bibi/ui";
import { useTranslations } from "next-intl";
import {
  type SkillScopeValue,
  type SkillStatusValue,
  scopeKey,
  statusColor,
  statusKey,
} from "@/lib/skill-labels";

export type SkillBadgesProps = {
  scope?: SkillScopeValue | undefined;
  status?: SkillStatusValue | undefined;
};

/** Scope and (when known) lifecycle status of a skill. */
export function SkillBadges({ scope, status }: SkillBadgesProps) {
  const t = useTranslations("skills");
  return (
    <span className="flex flex-wrap gap-1">
      {scope ? <StatusBadge label={t(`scope.${scopeKey({ scope })}`)} /> : null}
      {status ? (
        <StatusBadge label={t(`status.${statusKey({ status })}`)} color={statusColor({ status })} />
      ) : null}
    </span>
  );
}
