"use client";

import type { BillingSubscriptionRow } from "@bibi/core/schemas";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { PersistedDataTable } from "@/components/data-table/persisted-data-table";
import { TableFilterBar } from "@/components/data-table/table-filter-bar";
import type { TableQualifier } from "@/components/data-table/table-filter-query";
import { useClientTableView } from "@/components/data-table/use-client-table-view";
import { SubscriptionRowMenu } from "./subscription-row-actions";
import { subscriptionName, useSubscriptionColumns } from "./use-subscription-columns";

export type SubscriptionsTableProps = { subscriptions: BillingSubscriptionRow[] };

function useSubscriptionQualifiers({ subscriptions }: SubscriptionsTableProps) {
  const t = useTranslations("admin.stripe.subscriptions");
  return useMemo<TableQualifier<BillingSubscriptionRow>[]>(() => {
    const statuses = [...new Set(subscriptions.flatMap((row) => row.stripe.status ?? []))];
    const syncOptions = [t("inSync"), t("differs")];
    return [
      {
        key: "status",
        label: t("columns.status"),
        hint: statuses.join(", "),
        pick: (row) => (row.stripe.status ? [row.stripe.status] : []),
        options: statuses,
      },
      {
        key: "sync",
        label: t("columns.sync"),
        hint: syncOptions.join(", "),
        pick: (row) => [row.differences.length === 0 ? t("inSync") : t("differs")],
        options: syncOptions,
      },
    ];
  }, [t, subscriptions]);
}

/** Every subscription in Bibi's Stripe account beside its organization, with a sync per row. */
export function SubscriptionsTable({ subscriptions }: SubscriptionsTableProps) {
  const t = useTranslations("admin.stripe.subscriptions");
  const columns = useSubscriptionColumns();
  const qualifiers = useSubscriptionQualifiers({ subscriptions });
  const view = useClientTableView({
    rows: subscriptions,
    qualifiers,
    getSearchText: (row) =>
      [subscriptionName({ row }), row.customerEmail, row.subscriptionId].join(" "),
  });
  return (
    <div className="grid gap-4">
      <TableFilterBar q={view.q} query={view.query} />
      <PersistedDataTable
        tableId="admin.stripe-subscriptions"
        columns={columns}
        data={view.rows}
        getRowId={(row) => row.subscriptionId}
        rowMenu={(row) => <SubscriptionRowMenu row={row} />}
        emptyText={t("empty")}
        pagination={view.pagination}
      />
    </div>
  );
}
