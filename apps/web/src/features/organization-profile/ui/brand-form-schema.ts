import type { OrganizationProfileDto } from "@bibi/core/schemas";
import { OrganizationProfileUpdateFieldsSchema } from "@bibi/core/schemas";
import type { z } from "zod";
import { blankToNull } from "@/lib/blank";
import { formSchema } from "@/lib/form-schema";

/** Raw values of the brand form: strings, "" meaning empty (ADR 0124). */
export type BrandFormValues = {
  logoKey: string;
  coverKey: string;
  accentColor: string;
  contactEmail: string;
  contactPhone: string;
};

/** Form strings → the shape `organizationProfile.update` validates. */
export function brandToInput({ values }: { values: BrandFormValues }) {
  return {
    logoKey: blankToNull({ value: values.logoKey }),
    coverKey: blankToNull({ value: values.coverKey }),
    accentColor: blankToNull({ value: values.accentColor }),
    contactEmail: blankToNull({ value: values.contactEmail }),
    contactPhone: blankToNull({ value: values.contactPhone }),
  };
}

export const brandFormSchema = formSchema({
  schema: OrganizationProfileUpdateFieldsSchema.pick({
    logoKey: true,
    coverKey: true,
    accentColor: true,
    contactEmail: true,
    contactPhone: true,
  }),
  toInput: brandToInput,
});

export type BrandFormOutput = z.output<typeof brandFormSchema>;

export type BrandDefaultsInput = {
  profile: Pick<
    OrganizationProfileDto,
    "logoKey" | "coverKey" | "accentColor" | "contactEmail" | "contactPhone"
  >;
};

export function brandDefaults({ profile }: BrandDefaultsInput): BrandFormValues {
  return {
    logoKey: profile.logoKey ?? "",
    coverKey: profile.coverKey ?? "",
    accentColor: profile.accentColor ?? "",
    contactEmail: profile.contactEmail ?? "",
    contactPhone: profile.contactPhone ?? "",
  };
}
