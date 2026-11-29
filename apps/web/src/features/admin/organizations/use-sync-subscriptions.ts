"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/lib/navigation";
import { useToastAction } from "@/lib/use-toast-action";
import { syncSubscriptionsAction } from "./actions";

/** Pulls one subscription, or all, from Stripe and shows the counts in the toast. */
export function useSyncSubscriptions() {
  const t = useTranslations("admin.stripe.subscriptions");
  const router = useRouter();
  const { run, pending } = useToastAction();
  const sync = ({ subscriptionId }: { subscriptionId?: string }) =>
    run({
      action: () => syncSubscriptionsAction(subscriptionId ? { subscriptionId } : {}),
      messages: { pending: t("syncing"), success: ({ value }) => t("synced", value) },
      onSuccess: () => router.refresh(),
    });
  return { sync, pending };
}
