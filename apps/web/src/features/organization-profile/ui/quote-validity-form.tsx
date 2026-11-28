"use client";

import { QuoteValidityDaysSchema } from "@bibi/core/schemas";
import { Button, Form } from "@bibi/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AdminSection } from "@/components/admin/admin-section";
import { TextField } from "@/components/form/text-field";
import { formSchema } from "@/lib/form-schema";
import { useRouter } from "@/lib/navigation";
import { useFormAction } from "@/lib/use-form-action";
import { useZodMessages } from "@/lib/use-zod-messages";
import { saveOrganizationAction } from "../../welcome/actions";

type ValidityValues = { quoteValidityDays: string };

const schema = formSchema({
  schema: z.object({ quoteValidityDays: QuoteValidityDaysSchema }),
  toInput: ({ values }: { values: ValidityValues }) => ({
    quoteValidityDays:
      values.quoteValidityDays.trim() === "" ? Number.NaN : Number(values.quoteValidityDays),
  }),
});

export type QuoteValidityFormProps = { days: number; canEdit: boolean };

/**
 * How long a sent quote can be answered (ADR 0124): 1 to 90 days. It is the default when a
 * quote is sent without a date, and the longest a quote may be valid.
 */
export function QuoteValidityForm({ days, canEdit }: QuoteValidityFormProps) {
  const t = useTranslations("organizationSettings.quoteValidity");
  const common = useTranslations("common");
  const router = useRouter();
  const form = useForm({
    resolver: zodResolver(schema, useZodMessages()),
    defaultValues: { quoteValidityDays: String(days) },
  });
  const { submit, pending } = useFormAction({
    form,
    action: ({ values }) => saveOrganizationAction({ input: values }),
    messages: { pending: common("saving"), success: t("saved") },
    onSuccess: () => router.refresh(),
  });
  return (
    <AdminSection section="quoteValidity" description={t("hint")}>
      <Form {...form}>
        <form onSubmit={submit} noValidate className="grid max-w-md gap-4">
          <fieldset disabled={!canEdit || pending} className="grid gap-4">
            <TextField
              form={form}
              name="quoteValidityDays"
              label={t("label")}
              type="number"
              step="1"
            />
          </fieldset>
          {canEdit ? (
            <div>
              <Button type="submit" disabled={pending}>
                {common("save")}
              </Button>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">{t("readOnly")}</p>
          )}
        </form>
      </Form>
    </AdminSection>
  );
}
