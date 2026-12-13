import {
  type DateTimeFormat,
  deriveRunSheetStatus,
  type RunSheetDto,
  type RunSheetStatus as RunSheetStatusEnum,
} from "@bibi/core/schemas";
import { StatusBadge } from "@bibi/ui";
import { useTranslations } from "next-intl";

/** A run sheet as the server (Date) or a tool result (ISO string) carries it. */
export type RunSheetStatusValue = Pick<
  RunSheetDto,
  "version" | "baseVersion" | "changes" | "blocked"
> & {
  publishedAt?: Date | string | null;
  fulfilledAt?: Date | string | null;
  sentAt?: Date | string | null;
};

export type RunSheetStatusProps = {
  runSheet: RunSheetStatusValue;
  /** The viewer's date and time format: `getDateTimeFormat()` on the server, the hook in a client card. */
  dates: DateTimeFormat;
  /** Leave out the published and done times, when stat cards show them. */
  hideDates?: boolean;
  /** Leave out the version badge, when the page shows which version it is another way. */
  hideVersion?: boolean;
};

export const RUN_SHEET_COLORS: Record<RunSheetStatusEnum, string> = {
  DRAFT: "var(--muted-foreground)",
  BLOCKED: "var(--destructive)",
  PENDING: "var(--muted-foreground)",
  REVISION_PENDING: "var(--warning)",
  FULFILLED: "var(--success)",
};

/**
 * Operational status badge (Draft, Blocked, Pending, Revision pending, Fulfilled),
 * version and timestamps.
 */
export function RunSheetStatus({
  runSheet,
  dates: format,
  hideDates = false,
  hideVersion = false,
}: RunSheetStatusProps) {
  const t = useTranslations("runSheet");
  const rawPublished = runSheet.publishedAt ?? runSheet.sentAt;
  const published = rawPublished ? new Date(rawPublished) : null;
  const fulfilled = runSheet.fulfilledAt ? new Date(runSheet.fulfilledAt) : null;
  const status = deriveRunSheetStatus({
    blocked: runSheet.blocked,
    publishedAt: published,
    baseVersion: runSheet.baseVersion,
    fulfilledAt: fulfilled,
  });

  return (
    <div data-slot="run-sheet-status" className="flex flex-wrap items-center gap-2 text-sm">
      <StatusBadge
        label={t(`status.${status.toLowerCase()}` as Parameters<typeof t>[0])}
        color={RUN_SHEET_COLORS[status]}
      />
      {hideVersion ? null : <StatusBadge label={t("version", { version: runSheet.version })} />}
      {hideDates ? null : fulfilled ? (
        <span className="text-muted-foreground text-xs">
          {t("fulfilledAt", { when: format.dateTime({ instant: fulfilled }) })}
        </span>
      ) : published ? (
        <span className="text-muted-foreground text-xs">
          {t("publishedAt", { when: format.dateTime({ instant: published }) })}
        </span>
      ) : null}
      {runSheet.baseVersion !== null ? (
        <span className="text-muted-foreground text-xs">
          {t("changes", { count: runSheet.changes.length, version: runSheet.baseVersion })}
        </span>
      ) : null}
    </div>
  );
}
