import { getOrganizationProfile } from "../../features/organization-profile/operations";
import { DEFAULT_QUOTE_VALIDITY_DAYS } from "../../features/organization-profile/retention";
import type { ExecuteContext } from "../../operations/context";
import { execute } from "../../operations/execute";
import type { DemoOrg } from "./types";

export type CheckDemoBrandInput = { context: ExecuteContext; org: DemoOrg };

/**
 * ADR 0124: the organization's profile holds the brand and quote validity days the data gives
 * (none for an organization that set nothing up). Returns failure messages.
 */
export async function checkDemoBrand({ context, org }: CheckDemoBrandInput): Promise<string[]> {
  const profile = await execute({ operation: getOrganizationProfile, input: {}, context });
  if (!profile.ok) return [`${org.slug}: could not read the profile`];
  const { brand } = org.config;
  const want = {
    accentColor: brand?.accentColor ?? null,
    contactPhone: brand?.contactPhone ?? null,
    contactEmail: brand?.contactEmail ?? null,
    quoteValidityDays: brand?.quoteValidityDays ?? DEFAULT_QUOTE_VALIDITY_DAYS,
  };
  return Object.entries(want)
    .filter(([key, value]) => profile.value[key as keyof typeof want] !== value)
    .map(([key, value]) => `${org.slug}: brand ${key} is not ${value}`);
}
