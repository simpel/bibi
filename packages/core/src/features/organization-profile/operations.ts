import { ok } from "../../errors/result";
import { defineOperation } from "../../operations/define-operation";
import { checkBrand } from "./brand";
import { setOrganizationDomainJoin } from "./domain-join-operation";
import { EMPTY_ORGANIZATION_PROFILE, loadOrganizationProfile } from "./load-organization-profile";
import { saveOrganizationProfile } from "./save-organization-profile";
import {
  OrganizationProfileGetInputSchema,
  OrganizationProfileSchema,
  OrganizationProfileSetSetupStatusInputSchema,
  OrganizationProfileUpdateInputSchema,
} from "./schema";

export const getOrganizationProfile = defineOperation({
  name: "organizationProfile.get",
  kind: "query",
  description:
    "Read the organization's profile: first setup status (PENDING, COMPLETED, SKIPPED), legal " +
    "name, org number, address, website, contact details, time zone, archive retention " +
    "days, quote validity days and the brand (logo, cover, accent colour). Defaults when never " +
    "saved.",
  input: OrganizationProfileGetInputSchema,
  output: OrganizationProfileSchema,
  permission: "configuration:read",
  handler: async ({ context }) => {
    const row = await loadOrganizationProfile({ context });
    return ok({ value: row ?? EMPTY_ORGANIZATION_PROFILE });
  },
});

export const updateOrganizationProfile = defineOperation({
  name: "organizationProfile.update",
  kind: "command",
  description:
    "Change the organization's legal name, org number, address, country (ISO-2), website, " +
    "contact email and phone, time zone (IANA), how many days archived records are kept " +
    "before they are deleted (archiveRetentionDays, 1 to 180), how many days a sent quote is " +
    "valid by default and at most (quoteValidityDays, 1 to 90), or the brand every public page " +
    "and customer email shows: logo and cover (keys from file.upload) and accent colour " +
    "(refused under 4.5:1 contrast on white). The contact email and phone are the public " +
    "contact details too. Omitted fields keep their value; null clears one. A new zone changes " +
    "how times display and are entered; no stored time moves.",
  input: OrganizationProfileUpdateInputSchema,
  output: OrganizationProfileSchema,
  permission: "configuration:write",
  handler: async ({ input, context }) => {
    const current = await loadOrganizationProfile({ context });
    const brand = checkBrand({ context, input, current });
    if (!brand.ok) return brand;
    return ok({ value: await saveOrganizationProfile({ context, data: input }) });
  },
});

export const setOrganizationSetupStatus = defineOperation({
  name: "organizationProfile.setSetupStatus",
  kind: "command",
  description:
    "Set where the organization is in its first setup: PENDING (start or restart it), " +
    "COMPLETED or SKIPPED.",
  input: OrganizationProfileSetSetupStatusInputSchema,
  output: OrganizationProfileSchema,
  permission: "pipeline:write",
  handler: async ({ input, context }) =>
    ok({ value: await saveOrganizationProfile({ context, data: input }) }),
});

/** The organization's own facts and first setup status (ADR 0061). */
export const organizationProfileOperations = [
  getOrganizationProfile,
  updateOrganizationProfile,
  setOrganizationSetupStatus,
  setOrganizationDomainJoin,
];

export { setOrganizationDomainJoin };
