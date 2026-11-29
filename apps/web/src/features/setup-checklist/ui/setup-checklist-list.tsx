import { SETUP_GROUPS, type SetupStep } from "@bibi/core/schemas";
import { useTranslations } from "next-intl";
import { SetupStepRow } from "./setup-step-row";

export type SetupChecklistListProps = {
  steps: SetupStep[];
  /** After a step's link is followed. */
  onNavigate: () => void;
};

/** Every step in its group, in order; a group with no step for the caller is left out. */
export function SetupChecklistList({ steps, onNavigate }: SetupChecklistListProps) {
  const t = useTranslations("setupChecklist");
  return (
    <>
      {SETUP_GROUPS.map((group) => {
        const inGroup = steps.filter((step) => step.group === group);
        if (inGroup.length === 0) return null;
        return (
          <section key={group} aria-labelledby={`setup-group-${group}`} className="py-2">
            <h3
              id={`setup-group-${group}`}
              className="text-xs font-medium tracking-wide text-muted-foreground uppercase"
            >
              {t(`groups.${group}`)}
            </h3>
            <ul className="divide-y">
              {inGroup.map((step) => (
                <SetupStepRow key={step.key} step={step} onNavigate={onNavigate} />
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
