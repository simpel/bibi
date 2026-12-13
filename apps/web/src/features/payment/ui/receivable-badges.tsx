import type { ReceivableProgress, ReceivableStatus } from "@bibi/core/schemas";
import { StatusBadge } from "@bibi/ui";
import { useTranslations } from "next-intl";

export type ReceivableBadgesProps = { status?: ReceivableStatus; progress: ReceivableProgress };

/** A receivable's lifecycle (deposits and invoices) and its derived payment progress. */
export function ReceivableBadges({ status, progress }: ReceivableBadgesProps) {
  const t = useTranslations("payment");
  return (
    <>
      {status ? <StatusBadge label={t(`receivableStatus.${status}`)} /> : null}
      {status === "VOID" ? null : (
        <StatusBadge
          label={t(`progress.${progress}`)}
          color={progress === "PAID" ? "var(--success)" : undefined}
        />
      )}
    </>
  );
}
