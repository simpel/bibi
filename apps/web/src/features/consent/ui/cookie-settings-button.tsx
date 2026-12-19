"use client";

import { useTranslations } from "next-intl";
import { useConsent } from "./consent-provider";

export type CookieSettingsButtonProps = { className?: string };

/** A link-styled button that shows the analytics question again, for footers and the legal page. */
export function CookieSettingsButton({ className }: CookieSettingsButtonProps) {
  const t = useTranslations("common.consent");
  const { available, openSettings } = useConsent();
  if (!available) return null;
  return (
    <button type="button" onClick={openSettings} className={className}>
      {t("settings")}
    </button>
  );
}
