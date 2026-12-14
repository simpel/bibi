"use client";

import { LOCALES, type Locale } from "@bibi/i18n";
import { Button, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@bibi/ui";
import { LanguagesIcon, MoonIcon, SunIcon, SunMoonIcon } from "lucide-react";
import { useLocale } from "next-intl";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { usePathname, useRouter } from "@/lib/navigation";

const subscribe = () => () => {};

export type SiteFooterSettingsProps = {
  /** Texts prepared on the server: the client provider of this page carries no `site` messages. */
  labels: {
    language: string;
    theme: string;
    themeToLight: string;
    themeToDark: string;
    locales: Record<Locale, string>;
  };
};

/** Footer controls of the public front page: language select (switches the URL prefix) and a light/dark toggle button. */
export function SiteFooterSettings({ labels }: SiteFooterSettingsProps) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  // next-themes knows the resolved theme only in the browser: show it after hydration.
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  const dark = resolvedTheme === "dark";
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Select
        value={locale}
        onValueChange={(next) => router.replace(pathname, { locale: next as Locale })}
      >
        <SelectTrigger aria-label={labels.language} className="h-8 w-auto">
          <LanguagesIcon />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {LOCALES.map((value) => (
            <SelectItem key={value} value={value}>
              {labels.locales[value]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {mounted ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={dark ? labels.themeToLight : labels.themeToDark}
          onClick={() => setTheme(dark ? "light" : "dark")}
        >
          {dark ? <SunIcon /> : <MoonIcon />}
        </Button>
      ) : (
        <Button type="button" variant="ghost" size="icon" aria-label={labels.theme} disabled>
          <SunMoonIcon />
        </Button>
      )}
    </div>
  );
}
