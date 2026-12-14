import type { SkillDto } from "@bibi/core";
import { StatusBadge } from "@bibi/ui";
import { getTranslations } from "next-intl/server";
import { SkillBadges } from "./skill-badges";

export type SkillMetaProps = { skill: SkillDto };

/** Scope, status, version and slug of a skill. */
export async function SkillMeta({ skill }: SkillMetaProps) {
  const t = await getTranslations("skills");
  return (
    <div className="flex flex-wrap items-center gap-2">
      <SkillBadges scope={skill.scope} status={skill.status} />
      <StatusBadge label={t("version", { version: skill.version })} />
      <StatusBadge label={skill.slug} />
    </div>
  );
}
