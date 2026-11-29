"use client";

import type { BillingSubscriptionRow } from "@bibi/core/schemas";
import { ContextMenuItem, DataTableRowActions } from "@bibi/ui";
import { RefreshCwIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSyncSubscriptions } from "./use-sync-subscriptions";

export type SubscriptionRowProps = { row: BillingSubscriptionRow };

/** Sync for one subscription; one without an organization has nothing to sync into. */
export function SubscriptionRowActions({ row }: SubscriptionRowProps) {
  const t = useTranslations("admin.stripe.subscriptions");
  const common = useTranslations("common");
  const { sync, pending } = useSyncSubscriptions();
  if (!row.organization) return null;
  return (
    <DataTableRowActions
      label={common("actions")}
      primary={[
        {
          label: t("sync"),
          icon: RefreshCwIcon,
          disabled: pending,
          onClick: () => sync({ subscriptionId: row.subscriptionId }),
        },
      ]}
    />
  );
}

/** Right-click menu for a row: the same Sync. */
export function SubscriptionRowMenu({ row }: SubscriptionRowProps) {
  const t = useTranslations("admin.stripe.subscriptions");
  const { sync, pending } = useSyncSubscriptions();
  if (!row.organization) return null;
  return (
    <ContextMenuItem
      disabled={pending}
      onSelect={() => sync({ subscriptionId: row.subscriptionId })}
    >
      {t("sync")}
    </ContextMenuItem>
  );
}
