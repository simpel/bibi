import { getOrganizationProfile } from "@bibi/core";
import type { Locale } from "@bibi/i18n";
import { getTranslations } from "next-intl/server";
import { AdminSection } from "@/components/admin/admin-section";
import { ErrorState } from "@/components/states/error-state";
import { can, getCallerAbilities } from "@/server/caller-abilities";
import { handleLoadError } from "@/server/load-error";
import { runOperation } from "@/server/run-operation";
import { BrandForm } from "./brand-form";

export type BrandSectionProps = { locale: Locale };

/** `/admin/brand`: logo, cover, accent colour and public contact details (ADR 0124). */
export async function BrandSection({ locale }: BrandSectionProps) {
  const [t, abilities, profile] = await Promise.all([
    getTranslations("organizationSettings.brand"),
    getCallerAbilities(),
    runOperation({ operation: getOrganizationProfile, input: {} }),
  ]);
  if (!profile.ok) {
    return (
      <AdminSection section="brand">
        <ErrorState inline errorKey={handleLoadError({ error: profile.error, locale })} />
      </AdminSection>
    );
  }
  return (
    <AdminSection section="brand" description={t("description")}>
      <BrandForm
        profile={profile.value}
        canEdit={can({ abilities, permission: "configuration:write" })}
      />
    </AdminSection>
  );
}
