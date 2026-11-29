"use client";

import { Button } from "@bibi/ui";
import { RefreshCwIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSyncSubscriptions } from "./use-sync-subscriptions";

/** Copies every subscription (status, period, extra seats) from Stripe onto the organizations. */
export function SyncAllButton() {
  const t = useTranslations("admin.stripe.subscriptions");
  const { sync, pending } = useSyncSubscriptions();
  return (
    <Button
      variant="outline"
      size="sm"
      className="gap-2"
      disabled={pending}
      onClick={() => sync({})}
    >
      <RefreshCwIcon className="size-4" />
      <span>{t("syncAll")}</span>
    </Button>
  );
}
