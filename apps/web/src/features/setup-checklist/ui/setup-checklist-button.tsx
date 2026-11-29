"use client";

import type { SetupChecklist } from "@bibi/core";
import { Button, Popover, PopoverContent, PopoverTrigger, ProgressRing } from "@bibi/ui";
import { useTranslations } from "next-intl";
import { Suspense, use, useState } from "react";
import { useSetupChecklistPromise } from "./setup-checklist-context";
import { SetupChecklistPanel } from "./setup-checklist-panel";

/** Whether the ring shows: something is left and the member has not hidden it. */
export function showsRing({ checklist }: { checklist: SetupChecklist | null }) {
  return Boolean(checklist && checklist.total > 0 && !checklist.complete && !checklist.hidden);
}

function Ring({ checklist }: { checklist: Promise<SetupChecklist | null> }) {
  const t = useTranslations("setupChecklist");
  const value = use(checklist);
  const [open, setOpen] = useState(false);
  if (!value || !showsRing({ checklist: value })) return null;
  const { completed, total } = value;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant={open ? "secondary" : "ghost"}
          size="icon"
          aria-label={t(open ? "hidePanel" : "showPanel", { completed, total })}
        >
          <ProgressRing value={completed} total={total} label={`${completed}/${total}`} />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(26rem,calc(100vw-2rem))] p-0">
        <SetupChecklistPanel checklist={value} onClose={() => setOpen(false)} />
      </PopoverContent>
    </Popover>
  );
}

/**
 * The top bar's progress ring (spec: setup-checklist): how much of the setup is done, opening
 * the checklist. Gone once every step is done or the member hid it.
 */
export function SetupChecklistButton() {
  const checklist = useSetupChecklistPromise();
  return (
    <Suspense fallback={null}>
      <Ring checklist={checklist} />
    </Suspense>
  );
}
