import type { SetupStep } from "@bibi/core";
import {
  Button,
  cn,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@bibi/ui";
import {
  CheckIcon,
  CircleCheckIcon,
  CircleIcon,
  CircleSlashIcon,
  EllipsisIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/lib/navigation";
import { stepHref } from "../lib/step-links";
import { useSetupChecklistAction } from "./use-setup-checklist-action";

export type SetupStepRowProps = {
  step: SetupStep;
  /** After the step's link is followed: the popover closes. */
  onNavigate: () => void;
};

function StepIcon({ step }: { step: SetupStep }) {
  if (step.done && step.mark === "SKIPPED" && !step.detected) {
    return <CircleSlashIcon className="size-5 text-muted-foreground" />;
  }
  if (step.done) return <CircleCheckIcon className="size-5 text-primary" />;
  return <CircleIcon className="size-5 text-muted-foreground/60" />;
}

/**
 * One step: its state, a link to the page that does it, and, unless its data already shows it
 * done, Mark as done, Skip or Undo in a ⋯ menu.
 */
export function SetupStepRow({ step, onNavigate }: SetupStepRowProps) {
  const t = useTranslations("setupChecklist");
  const { mark, pending } = useSetupChecklistAction();
  const title = t(`steps.${step.key}.title`);
  const skipped = step.mark === "SKIPPED" && !step.detected;
  return (
    <li className="flex items-start gap-3 py-2">
      <span className="mt-2.5">
        <StepIcon step={step} />
      </span>
      <Link
        href={stepHref({ step })}
        onClick={onNavigate}
        className="min-w-0 flex-1 rounded-md px-2 py-2 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className={cn("block text-sm font-medium", step.done && "text-muted-foreground")}>
          {title}
        </span>
        <span className="block text-sm text-muted-foreground">
          {t(`steps.${step.key}.description`)}
        </span>
        <span className="mt-1 block text-xs text-muted-foreground">
          {skipped ? t("skipped") : step.done ? t("done") : t("minutes", { minutes: step.minutes })}
        </span>
      </Link>
      {step.detected ? null : (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="mt-1.5"
              disabled={pending}
              aria-label={t("stepActions", { step: title })}
            >
              <EllipsisIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {step.mark ? (
              <DropdownMenuItem onSelect={() => mark({ step: step.key, mark: null })}>
                {t("undo")}
              </DropdownMenuItem>
            ) : (
              <>
                <DropdownMenuItem onSelect={() => mark({ step: step.key, mark: "DONE" })}>
                  <CheckIcon />
                  {t("markDone")}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => mark({ step: step.key, mark: "SKIPPED" })}>
                  <CircleSlashIcon />
                  {t("skip")}
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </li>
  );
}
