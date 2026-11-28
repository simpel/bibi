"use client";

import type { OrganizationProfileDto } from "@bibi/core/schemas";
import { Button, Form } from "@bibi/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { useRouter } from "@/lib/navigation";
import { useFormAction } from "@/lib/use-form-action";
import { useZodMessages } from "@/lib/use-zod-messages";
import { saveOrganizationAction } from "../../welcome/actions";
import { BrandFields } from "./brand-fields";
import {
  type BrandFormOutput,
  type BrandFormValues,
  brandDefaults,
  brandFormSchema,
} from "./brand-form-schema";

export type BrandFormProps = {
  profile: Pick<
    OrganizationProfileDto,
    "logoKey" | "coverKey" | "accentColor" | "contactEmail" | "contactPhone"
  >;
  canEdit: boolean;
};

/**
 * The organization's brand (ADR 0124): logo, cover, accent colour and public contact details,
 * saved together with Save and shown on the booking, quote and payment pages and in emails.
 */
export function BrandForm({ profile, canEdit }: BrandFormProps) {
  const t = useTranslations("organizationSettings.brand");
  const common = useTranslations("common");
  const router = useRouter();
  const form = useForm<BrandFormValues, unknown, BrandFormOutput>({
    mode: "onBlur",
    resolver: zodResolver(brandFormSchema, useZodMessages()),
    defaultValues: brandDefaults({ profile }),
  });
  const { submit, pending } = useFormAction({
    form,
    action: ({ values }) => saveOrganizationAction({ input: values }),
    messages: { pending: common("saving"), success: t("saved") },
    // Core refuses a colour under 4.5:1 on white: say so on the field, not "invalid".
    onError: ({ error }) => {
      if (error.issues.some(({ path }) => path === "accentColor")) {
        form.setError("accentColor", { message: t("accentTooLight") });
      }
    },
    onSuccess: ({ value }) => {
      form.reset(brandDefaults({ profile: value }));
      router.refresh();
    },
  });
  return (
    <Form {...form}>
      <form onSubmit={submit} noValidate className="grid max-w-2xl gap-6">
        <fieldset disabled={!canEdit || pending} className="grid gap-6">
          <BrandFields form={form} />
        </fieldset>
        {canEdit ? (
          <div>
            <Button type="submit" disabled={pending || !form.formState.isDirty}>
              {common("save")}
            </Button>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">{t("readOnly")}</p>
        )}
      </form>
    </Form>
  );
}
