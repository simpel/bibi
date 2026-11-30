"use client";

import { LOCALES, type Locale } from "@bibi/i18n";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@bibi/ui";
import { LanguagesIcon, SunMoonIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { usePathname, useRouter } from "@/lib/navigation";

const LOCALE_LABEL = { sv: "languageSv", en: "languageEn" } as const;
const THEMES = [
  { value: "light", labelKey: "themeLight" },
  { value: "dark", labelKey: "themeDark" },
  { value: "system", labelKey: "themeSystem" },
] as const;

const subscribe = () => () => {};

/** Footer controls of the public front page: language (switches the URL prefix) and theme (light, dark, system). */
export function SiteFooterSettings() {
  const t = useTranslations("site");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  // next-themes knows the stored theme only in the browser: show it after hydration.
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Select
        value={locale}
        onValueChange={(next) => router.replace(pathname, { locale: next as Locale })}
      >
        <SelectTrigger aria-label={t("language")} className="h-8 w-auto">
          <LanguagesIcon />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {LOCALES.map((value) => (
            <SelectItem key={value} value={value}>
              {t(LOCALE_LABEL[value])}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={mounted ? theme : undefined} onValueChange={setTheme}>
        <SelectTrigger aria-label={t("theme")} className="h-8 w-auto">
          <SunMoonIcon />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {THEMES.map(({ value, labelKey }) => (
            <SelectItem key={value} value={value}>
              {t(labelKey)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
