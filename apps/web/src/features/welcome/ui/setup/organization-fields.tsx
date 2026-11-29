"use client";

import { findCountryByCode } from "@bibi/ui";
import { useTranslations } from "next-intl";
import type { UseFormReturn } from "react-hook-form";
import { CheckField } from "@/components/form/check-field";
import { CountryField } from "@/components/form/country-field";
import { EmailField } from "@/components/form/email-field";
import { PhoneField } from "@/components/form/phone-field";
import { TextField } from "@/components/form/text-field";
import { WebsiteField } from "@/components/form/website-field";
import { AccentField, ImageField } from "@/features/organization-profile/ui/brand-fields";
import type { OrganizationStepOutput, OrganizationStepValues } from "./organization-schema";

export type OrganizationFieldsProps = {
  form: UseFormReturn<OrganizationStepValues, unknown, OrganizationStepOutput>;
  canCreateVenue: boolean;
};

type Key = Exclude<
  keyof OrganizationStepValues,
  "alsoVenue" | "country" | "logoKey" | "coverKey" | "accentColor"
>;

/** Legal name, number, address, website and contact, in the order a quote shows them. */
export function OrganizationFields({ form, canCreateVenue }: OrganizationFieldsProps) {
  const t = useTranslations("welcome.setup.organization");
  // An untouched phone follows the chosen country's dial code, so the form works outside Sweden.
  const followCountry = ({ code }: { code: string }) => {
    const dialCode = findCountryByCode({ code })?.dialCode;
    const phone = form.getValues("contactPhone");
    if (dialCode && (phone === "" || /^\+\d+ ?$/.test(phone))) {
      form.setValue("contactPhone", `${dialCode} `);
    }
  };
  const text = ({
    name,
    extra = {},
  }: {
    name: Key;
    extra?: { type?: "email" | "tel"; autoComplete?: string };
  }) => <TextField form={form} name={name} label={t(name)} {...extra} />;
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        {text({ name: "legalName", extra: { autoComplete: "organization" } })}
        {text({ name: "orgNumber" })}
      </div>
      {text({ name: "streetAddress", extra: { autoComplete: "street-address" } })}
      <div className="grid gap-4 sm:grid-cols-[8rem_1fr_13rem]">
        {text({ name: "postalCode", extra: { autoComplete: "postal-code" } })}
        {text({ name: "city", extra: { autoComplete: "address-level2" } })}
        <CountryField
          form={form}
          name="country"
          label={t("country")}
          onCountryChange={followCountry}
        />
      </div>
      <WebsiteField form={form} name="website" label={t("website")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <EmailField form={form} name="contactEmail" label={t("contactEmail")} />
        <PhoneField form={form} name="contactPhone" label={t("contactPhone")} />
      </div>
      <ImageField form={form} name="logoKey" kind="logo" required />
      <ImageField form={form} name="coverKey" kind="cover" />
      <AccentField form={form} name="accentColor" />
      {canCreateVenue ? <CheckField form={form} name="alsoVenue" label={t("alsoVenue")} /> : null}
    </>
  );
}
