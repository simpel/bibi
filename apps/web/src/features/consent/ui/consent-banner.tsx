import { Button } from "@bibi/ui";
import { useTranslations } from "next-intl";
import { Link } from "@/lib/navigation";
import type { Consent } from "../lib/consent-cookie";

export type ConsentBannerProps = {
  consent: Consent | undefined;
  onChoose: (consent: Consent) => void;
};

/** The analytics question at the bottom of every page: decline and accept weigh the same. */
export function ConsentBanner({ consent, onChoose }: ConsentBannerProps) {
  const t = useTranslations("common.consent");
  return (
    <section
      aria-label={t("label")}
      className="fixed inset-x-0 bottom-0 z-50 border-t bg-background p-4 shadow-lg sm:inset-x-auto sm:right-4 sm:bottom-4 sm:max-w-md sm:rounded-lg sm:border"
    >
      <h2 className="text-sm font-semibold">{t("title")}</h2>
      <p className="mt-1 text-sm text-pretty text-muted-foreground">
        {t.rich("body", {
          link: (chunks) => (
            <Link href="/legal#cookies" className="text-foreground underline">
              {chunks}
            </Link>
          ),
        })}
      </p>
      {consent ? (
        <p className="mt-2 text-xs text-muted-foreground">
          {t(consent === "granted" ? "currentlyGranted" : "currentlyDenied")}
        </p>
      ) : null}
      <div className="mt-3 flex gap-2">
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          onClick={() => onChoose("denied")}
        >
          {t("decline")}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          onClick={() => onChoose("granted")}
        >
          {t("accept")}
        </Button>
      </div>
    </section>
  );
}
