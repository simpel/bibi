"use client";

import { Button } from "@bibi/ui";
import { RefreshCwIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { ConfirmActionDialog } from "@/components/confirm-action-dialog";
import { syncProductsAction } from "./actions";

/** Takes the products' prices from Stripe after a confirm: what new subscriptions pay changes. */
export function SyncProductsButton() {
  const t = useTranslations("admin.stripe.products");
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" size="sm" className="gap-2" onClick={() => setOpen(true)}>
        <RefreshCwIcon className="size-4" />
        <span>{t("syncAction")}</span>
      </Button>
      <ConfirmActionDialog
        open={open}
        onOpenChange={setOpen}
        label={t("syncAction")}
        description={t("confirmDescription")}
        messages={{
          pending: t("syncing"),
          success: ({ value }) => t("synced", { updated: value.updated }),
        }}
        action={syncProductsAction}
      />
    </>
  );
}
