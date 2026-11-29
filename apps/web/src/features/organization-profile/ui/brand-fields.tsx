import {
  ColorPicker,
  FormControl,
  FormController,
  FormDescription,
  FormItem,
  FormLabel,
  FormMessage,
  VisualTile,
} from "@bibi/ui";
import { useTranslations } from "next-intl";
import type { FieldValues, Path, PathValue, UseFormReturn } from "react-hook-form";
import { EmailField } from "@/components/form/email-field";
import { ImageUploadField } from "@/components/form/image-upload-field";
import { PhoneField } from "@/components/form/phone-field";
import { fileUrl } from "@/lib/file-url";
import type { BrandFormOutput, BrandFormValues } from "./brand-form-schema";

export type BrandFormApi = UseFormReturn<BrandFormValues, unknown, BrandFormOutput>;

/** The accent colour picker; `name` is a text field of the form holding "#rrggbb" ("" = none). */
export function AccentField<V extends FieldValues>({
  form,
  name,
}: {
  form: UseFormReturn<V, unknown, unknown>;
  name: Path<V>;
}) {
  const t = useTranslations("organizationSettings.brand");
  return (
    <FormController
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{t("accent")}</FormLabel>
          <FormControl>
            <ColorPicker
              value={String(field.value ?? "")}
              onChange={field.onChange}
              onBlur={field.onBlur}
              name={field.name}
              placeholder={t("accentPick")}
              hexLabel={t("accentHex")}
              clearLabel={t("accentClear")}
              className="w-fit min-w-40"
            />
          </FormControl>
          <FormDescription>{t("accentHint")}</FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

export type ImageFieldProps<V extends FieldValues> = {
  form: UseFormReturn<V, unknown, unknown>;
  /** A text field of the form holding the stored image key ("" = none). */
  name: Path<V>;
  kind: "logo" | "cover";
  required?: boolean;
};

/** Upload, replace or remove the brand's logo or cover (ADR 0124). */
export function ImageField<V extends FieldValues>({
  form,
  name,
  kind,
  required,
}: ImageFieldProps<V>) {
  const t = useTranslations("organizationSettings.brand");
  const imageKey = String(form.watch(name) ?? "");
  const error = form.getFieldState(name, form.formState).error?.message;
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1 text-sm font-medium">
        {t(kind)}
        {required ? <span className="ml-0.5 text-destructive">*</span> : null}
      </legend>
      <div className="flex items-start gap-4">
        {imageKey ? <VisualTile size="lg" src={fileUrl({ key: imageKey })} /> : null}
        <ImageUploadField
          imageKey={imageKey}
          onChange={(key) =>
            form.setValue(name, key as PathValue<V, Path<V>>, {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
          hint={t(kind === "logo" ? "logoHint" : "coverHint")}
        />
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </fieldset>
  );
}

/** The brand's fields in reading order: logo, cover, accent colour, public contact details. */
export function BrandFields({ form }: { form: BrandFormApi }) {
  const t = useTranslations("organizationSettings.brand");
  return (
    <>
      <ImageField form={form} name="logoKey" kind="logo" />
      <ImageField form={form} name="coverKey" kind="cover" />
      <AccentField form={form} name="accentColor" />
      <div className="grid gap-4 sm:grid-cols-2">
        <PhoneField form={form} name="contactPhone" label={t("phone")} />
        <EmailField form={form} name="contactEmail" label={t("email")} />
      </div>
      <p className="-mt-4 text-xs text-muted-foreground">{t("contactHint")}</p>
    </>
  );
}
