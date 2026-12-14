import { Button, cn } from "@bibi/ui";
import { getTranslations } from "next-intl/server";
import { getSessionState } from "@/server/session";

export type SiteActionsProps = {
  locale: string;
  appUrl: string;
  /** Show "Log in" beside the trial button: only in the header. */
  login?: boolean;
  className?: string;
};

/** Signed in: one "To the app" button. Otherwise the trial button, with "Log in" where asked. Both leave for the app host. */
export async function SiteActions({ locale, appUrl, login = false, className }: SiteActionsProps) {
  const t = await getTranslations("site");
  const state = await getSessionState();
  if (state.status === "anonymous") {
    return (
      <div className={cn("flex flex-wrap items-center gap-3", className)}>
        {login ? (
          <Button asChild variant="ghost">
            <a href={`${appUrl}/${locale}/login`}>{t("login")}</a>
          </Button>
        ) : null}
        <Button asChild>
          <a href={`${appUrl}/${locale}/sign-up`}>{t("signUp")}</a>
        </Button>
      </div>
    );
  }
  const path = state.status === "ready" ? state.organizationSlug : "welcome";
  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <Button asChild>
        <a href={`${appUrl}/${locale}/${path}`}>{t("toApp")}</a>
      </Button>
    </div>
  );
}
