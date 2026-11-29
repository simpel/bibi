"use client";

import type { BillingSubscriptionRow } from "@bibi/core/schemas";
import {
  actionsColumn,
  type ColumnDef,
  createTableColumns,
  dateColumn,
  numberColumn,
  StatusBadge,
  statusColumn,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@bibi/ui";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { useDateTimeFormat } from "@/lib/time/use-date-time-format";
import { SubscriptionRowActions } from "./subscription-row-actions";

type Column = ColumnDef<BillingSubscriptionRow>;

/** Stripe's subscription statuses in the table's colours. */
export function subscriptionStatusColor({ status }: { status: string | null }): string {
  if (status === "active") return "var(--success)";
  if (status === "trialing" || status === "past_due" || status === "paused")
    return "var(--warning)";
  if (status === "unpaid" || status === "incomplete") return "var(--destructive)";
  return "var(--muted-foreground)";
}

/** The row's name: its organization, or the Stripe customer when none is found. */
export const subscriptionName = ({ row }: { row: BillingSubscriptionRow }) =>
  row.organization?.name ?? row.customerEmail ?? row.customerId;

function SyncBadge({ row }: { row: BillingSubscriptionRow }) {
  const t = useTranslations("admin.stripe.subscriptions");
  if (row.differences.length === 0)
    return <StatusBadge label={t("inSync")} color="var(--success)" />;
  const fields = row.differences.map((difference) => t(`fields.${difference.field}`)).join(", ");
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span>
          <StatusBadge label={t("differs")} color="var(--warning)" />
        </span>
      </TooltipTrigger>
      <TooltipContent className="max-w-xs">{t("differsHint", { fields })}</TooltipContent>
    </Tooltip>
  );
}

export function useSubscriptionColumns(): Column[] {
  const t = useTranslations("admin.stripe.subscriptions");
  const common = useTranslations("common");
  const format = useDateTimeFormat();
  return useMemo(
    () =>
      createTableColumns<BillingSubscriptionRow>({
        primary: [
          {
            id: "organization",
            header: t("columns.organization"),
            accessorFn: (row) => subscriptionName({ row }),
            cell: ({ row }) => (
              <div className="grid">
                <span className="font-medium">{subscriptionName({ row: row.original })}</span>
                <span className="text-xs text-muted-foreground">
                  {row.original.organization
                    ? (row.original.customerEmail ?? row.original.customerId)
                    : t("unmatched")}
                </span>
              </div>
            ),
          },
        ],
        relations: [
          {
            id: "interval",
            header: t("columns.interval"),
            accessorFn: (row) => row.stripe.interval ?? "",
            cell: ({ row }) =>
              row.original.stripe.interval ? t(`interval.${row.original.stripe.interval}`) : "–",
          },
        ],
        status: [
          statusColumn<BillingSubscriptionRow>({
            header: t("columns.status"),
            getStatus: (row) =>
              row.stripe.status
                ? { label: row.stripe.status, color: subscriptionStatusColor(row.stripe) }
                : null,
          }),
          {
            id: "sync",
            header: t("columns.sync"),
            accessorFn: (row) => row.differences.length,
            cell: ({ row }) => <SyncBadge row={row.original} />,
          },
        ],
        dates: [
          dateColumn<BillingSubscriptionRow>({
            id: "periodEnd",
            header: t("columns.periodEnd"),
            getSortValue: (row) => row.stripe.currentPeriodEnd?.getTime() ?? 0,
            cell: (row) =>
              row.stripe.currentPeriodEnd
                ? format.date({ instant: row.stripe.currentPeriodEnd })
                : "–",
          }),
        ],
        numbers: [
          numberColumn<BillingSubscriptionRow>({
            id: "seats",
            header: t("columns.seats"),
            getValue: (row) => row.stripe.extraSeats,
            cell: (row) => row.stripe.extraSeats,
          }),
        ],
        actions: [
          actionsColumn<BillingSubscriptionRow>({
            label: common("actions"),
            cell: (row) => <SubscriptionRowActions row={row} />,
          }),
        ],
      }),
    [t, common, format],
  );
}
