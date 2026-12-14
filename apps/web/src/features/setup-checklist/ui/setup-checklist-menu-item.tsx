"use client";

import type { SetupChecklist } from "@bibi/core";
import { DropdownMenuItem } from "@bibi/ui";
import { ListChecksIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Suspense, use } from "react";
import { useSetupChecklistPromise } from "./setup-checklist-context";
import { useSetupChecklistAction } from "./use-setup-checklist-action";

function ShowItem({ checklist }: { checklist: Promise<SetupChecklist | null> }) {
  const t = useTranslations("setupChecklist");
  const value = use(checklist);
  const { setHidden } = useSetupChecklistAction();
  if (!value?.hidden || value.complete || value.total === 0) return null;
  return (
    <DropdownMenuItem className="max-md:hidden" onSelect={() => setHidden({ hidden: false })}>
      <ListChecksIcon />
      {t("show")}
    </DropdownMenuItem>
  );
}

/**
 * In the user menu while the member has hidden an unfinished setup checklist: shows it again.
 * Hidden on phones, where the checklist box itself is not shown.
 */
export function SetupChecklistMenuItem() {
  const checklist = useSetupChecklistPromise();
  return (
    <Suspense fallback={null}>
      <ShowItem checklist={checklist} />
    </Suspense>
  );
}
