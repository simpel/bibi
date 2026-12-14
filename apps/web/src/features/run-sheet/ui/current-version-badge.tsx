import { StatusBadge } from "@bibi/ui";
import { useTranslations } from "next-intl";

export type CurrentVersionBadgeProps = { current: boolean; version: number };

/**
 * Whether a version is the one to work from: green "Current version", or amber "Not the current
 * version" on every older one, so a stale printout or link is never mistaken for the latest.
 */
export function CurrentVersionBadge({ current, version }: CurrentVersionBadgeProps) {
  const t = useTranslations("runSheet");
  return (
    <span data-slot="current-version-badge" title={t("version", { version })}>
      <StatusBadge
        label={current ? t("currentVersion") : t("notCurrentVersion")}
        color={current ? "var(--success)" : "var(--warning)"}
      />
    </span>
  );
}
