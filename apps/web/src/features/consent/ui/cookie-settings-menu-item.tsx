import { DropdownMenuItem } from "@bibi/ui";
import { CookieIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useConsent } from "./consent-provider";

/** User-menu entry that shows the analytics question again. */
export function CookieSettingsMenuItem() {
  const t = useTranslations("common.consent");
  const { available, openSettings } = useConsent();
  if (!available) return null;
  return (
    <DropdownMenuItem onSelect={openSettings}>
      <CookieIcon />
      {t("settings")}
    </DropdownMenuItem>
  );
}
