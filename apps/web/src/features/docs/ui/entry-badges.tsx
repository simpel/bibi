import { StatusBadge } from "@bibi/ui";
import { useTranslations } from "next-intl";
import type { ReferenceEntry } from "../reference/types";

export type EntryBadgesProps = { entry: ReferenceEntry };

/** Read-only / changes data, AI approval and the permission the caller needs. */
export function EntryBadges({ entry }: EntryBadgesProps) {
  const t = useTranslations("docs.reference");
  return (
    <div className="flex flex-wrap gap-1.5">
      <StatusBadge label={entry.readOnly ? t("readOnly") : t("changesData")} />
      {entry.approval && <StatusBadge label={t("approval")} color="var(--warning)" />}
      <StatusBadge label={entry.permission} />
    </div>
  );
}
