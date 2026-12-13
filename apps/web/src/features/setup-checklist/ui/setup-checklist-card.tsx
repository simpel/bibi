"use client";

import type { SetupChecklist } from "@bibi/core";
import { Button } from "@bibi/ui";
import { ChevronDownIcon, ChevronUpIcon, EyeOffIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Suspense, use, useState } from "react";
import { useSetupChecklistPromise } from "./setup-checklist-context";
import { SetupChecklistList } from "./setup-checklist-list";
import { SetupStepRow } from "./setup-step-row";
import { useSetupChecklistAction } from "./use-setup-checklist-action";

/** Whether the card shows: something is left and the member has not hidden it. */
export function showsChecklist({ checklist }: { checklist: SetupChecklist | null }) {
  return Boolean(checklist && checklist.total > 0 && !checklist.complete && !checklist.hidden);
}

type HeaderProps = { checklist: SetupChecklist; expanded: boolean; onToggle: () => void };

/** Title, "n of m done" with a bar, and the expand button; the whole row toggles. */
function CardHeader({ checklist, expanded, onToggle }: HeaderProps) {
  const t = useTranslations("setupChecklist");
  const { completed, total } = checklist;
  const share = Math.round((completed / total) * 100);
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={expanded}
      aria-controls="setup-checklist-body"
      className="flex w-full items-center gap-3 rounded-t-xl px-4 pt-3 pb-2 text-left outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="font-medium">{t("title")}</span>
          <span className="text-xs text-muted-foreground tabular-nums">
            {t("progress", { completed, total })}
          </span>
        </span>
        <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-muted">
          <span
            className="block h-full rounded-full bg-primary transition-[width] duration-500 motion-reduce:transition-none"
            style={{ width: `${share}%` }}
          />
        </span>
      </span>
      <span className="sr-only">{expanded ? t("collapse") : t("expand")}</span>
      {expanded ? (
        <ChevronDownIcon className="size-5 shrink-0 text-muted-foreground" />
      ) : (
        <ChevronUpIcon className="size-5 shrink-0 text-muted-foreground" />
      )}
    </button>
  );
}

function Card({ checklist }: { checklist: Promise<SetupChecklist | null> }) {
  const t = useTranslations("setupChecklist");
  const value = use(checklist);
  const [expanded, setExpanded] = useState(false);
  const { setHidden, pending } = useSetupChecklistAction();
  if (!value || !showsChecklist({ checklist: value })) return null;
  const next = value.steps.find((step) => !step.done);
  return (
    <aside
      aria-label={t("title")}
      data-slot="setup-checklist"
      className="fixed right-4 bottom-4 z-40 hidden max-h-[calc(100vh-6rem)] w-[min(24rem,calc(100vw-2rem))] flex-col rounded-xl border bg-popover text-popover-foreground shadow-xl ring-1 ring-foreground/5 md:flex group-has-[[data-layout=canvas]]/main:hidden"
    >
      <CardHeader checklist={value} expanded={expanded} onToggle={() => setExpanded(!expanded)} />
      <div id="setup-checklist-body" className="min-h-0 flex-1 overflow-y-auto px-4 pb-2">
        {expanded ? (
          <SetupChecklistList steps={value.steps} onNavigate={() => setExpanded(false)} />
        ) : next ? (
          <>
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {t("next")}
            </p>
            <ul>
              <SetupStepRow step={next} onNavigate={() => undefined} />
            </ul>
          </>
        ) : null}
      </div>
      {expanded ? (
        <div className="flex justify-end border-t px-4 py-2">
          <Button
            variant="ghost"
            size="sm"
            disabled={pending}
            onClick={() => setHidden({ hidden: true })}
          >
            <EyeOffIcon />
            {t("hide")}
          </Button>
        </div>
      ) : null}
    </aside>
  );
}

/**
 * The setup checklist at the bottom right (spec: setup-checklist): progress and the next open
 * step, expanding to every step. Gone once every step is done or the member hid it, and on
 * phones. Mounted last in `main`: scrolling pages pad their end clear of it, canvas pages leave it out.
 */
export function SetupChecklistCard() {
  const checklist = useSetupChecklistPromise();
  return (
    <Suspense fallback={null}>
      <Card checklist={checklist} />
    </Suspense>
  );
}
