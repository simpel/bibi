import { resolveLocale } from "@bibi/i18n";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LegalPage } from "@/features/legal/ui/legal-page";

type RouteProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const locale = resolveLocale({ value: (await params).locale });
  const t = await getTranslations({ locale, namespace: "legal" });
  return {
    title: t("accessibilityPage.metaTitle"),
    description: t("accessibilityPage.metaDescription"),
  };
}

export default async function Route({ params }: RouteProps) {
  const locale = resolveLocale({ value: (await params).locale });
  setRequestLocale(locale);
  return <LegalPage locale={locale} page="accessibilityPage" />;
}
