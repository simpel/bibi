import type { SetupStepKey, SetupStepMark } from "@bibi/core";
import { useTranslations } from "next-intl";
import { useRouter } from "@/lib/navigation";
import { useToastAction } from "@/lib/use-toast-action";
import { markSetupStepAction, setSetupChecklistHiddenAction } from "../actions";

/**
 * The checklist's two commands in the one-toast flow; each refreshes the shell so the ring and
 * the list read the checklist again.
 */
export function useSetupChecklistAction() {
  const t = useTranslations("setupChecklist");
  const common = useTranslations("common");
  const router = useRouter();
  const { run, pending } = useToastAction();
  const refresh = () => router.refresh();
  const mark = ({ step, mark }: { step: SetupStepKey; mark: SetupStepMark | null }) =>
    run({
      action: () => markSetupStepAction({ step, mark }),
      messages: { pending: common("saving"), success: t("marked") },
      onSuccess: refresh,
    });
  const setHidden = ({ hidden }: { hidden: boolean }) =>
    run({
      action: () => setSetupChecklistHiddenAction({ hidden }),
      messages: { pending: common("saving"), success: hidden ? t("hiddenDone") : t("shownDone") },
      onSuccess: refresh,
    });
  return { mark, setHidden, pending };
}
