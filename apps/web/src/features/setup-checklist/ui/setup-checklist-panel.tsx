import { SETUP_GROUPS, type SetupChecklist } from "@bibi/core/schemas";
import { Button, ProgressRing } from "@bibi/ui";
import { EyeOffIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { SetupStepRow } from "./setup-step-row";
import { useSetupChecklistAction } from "./use-setup-checklist-action";

export type SetupChecklistPanelProps = {
  checklist: SetupChecklist;
  /** Closes the popover: after a link is followed or the checklist is hidden. */
  onClose: () => void;
};

/** The checklist in the popover: progress, the steps in their groups, and Hide checklist. */
export function SetupChecklistPanel({ checklist, onClose }: SetupChecklistPanelProps) {
  const t = useTranslations("setupChecklist");
  const { setHidden, pending } = useSetupChecklistAction();
  const { completed, total } = checklist;
  return (
    <div className="flex max-h-[min(36rem,calc(100vh-6rem))] flex-col">
      <div className="flex items-center gap-3 border-b px-4 py-3">
        <ProgressRing size="md" value={completed} total={total} label={`${completed}/${total}`} />
        <div className="min-w-0">
          <p className="font-medium">{t("title")}</p>
          <p className="text-sm text-muted-foreground">{t("description")}</p>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-2">
        {SETUP_GROUPS.map((group) => {
          const steps = checklist.steps.filter((step) => step.group === group);
          if (steps.length === 0) return null;
          return (
            <section key={group} aria-labelledby={`setup-group-${group}`} className="py-2">
              <h3
                id={`setup-group-${group}`}
                className="text-xs font-medium tracking-wide text-muted-foreground uppercase"
              >
                {t(`groups.${group}`)}
              </h3>
              <ul className="divide-y">
                {steps.map((step) => (
                  <SetupStepRow key={step.key} step={step} onNavigate={onClose} />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      <div className="flex items-center justify-between gap-2 border-t px-4 py-2">
        <span className="text-sm text-muted-foreground">{t("progress", { completed, total })}</span>
        <Button
          variant="ghost"
          size="sm"
          disabled={pending}
          onClick={() => {
            setHidden({ hidden: true });
            onClose();
          }}
        >
          <EyeOffIcon />
          {t("hide")}
        </Button>
      </div>
    </div>
  );
}
