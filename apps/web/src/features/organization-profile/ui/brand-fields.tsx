import {
  ColorSwatch,
  FormControl,
  FormController,
  FormDescription,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  VisualTile,
} from "@bibi/ui";
import { useTranslations } from "next-intl";
import type { UseFormReturn } from "react-hook-form";
import { ImageUploadField } from "@/components/form/image-upload-field";
import { TextField } from "@/components/form/text-field";
import { fileUrl } from "@/lib/file-url";
import type { BrandFormOutput, BrandFormValues } from "./brand-form-schema";

export type BrandFormApi = UseFormReturn<BrandFormValues, unknown, BrandFormOutput>;

const HEX = /^#[0-9a-fA-F]{6}$/;

function AccentField({ form }: { form: BrandFormApi }) {
  const t = useTranslations("organizationSettings.brand");
  return (
    <FormController
      control={form.control}
      name="accentColor"
      render={({ field }) => (
        <FormItem>
          <FormLabel>{t("accent")}</FormLabel>
          <div className="flex items-center gap-3">
            <FormControl>
              <Input {...field} className="max-w-40" placeholder="#1a56db" autoComplete="off" />
            </FormControl>
            {HEX.test(field.value) ? <ColorSwatch size="md" color={field.value} /> : null}
          </div>
          <FormDescription>{t("accentHint")}</FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

function ImageField({ form, name }: { form: BrandFormApi; name: "logoKey" | "coverKey" }) {
  const t = useTranslations("organizationSettings.brand");
  const imageKey = form.watch(name);
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1 text-sm font-medium">
        {t(name === "logoKey" ? "logo" : "cover")}
      </legend>
      <div className="flex items-start gap-4">
        {imageKey ? <VisualTile size="lg" src={fileUrl({ key: imageKey })} /> : null}
        <ImageUploadField
          imageKey={imageKey}
          onChange={(key) => form.setValue(name, key, { shouldDirty: true })}
          hint={t(name === "logoKey" ? "logoHint" : "coverHint")}
        />
      </div>
    </fieldset>
  );
}

/** The brand's fields in reading order: logo, cover, accent colour, public contact details. */
export function BrandFields({ form }: { form: BrandFormApi }) {
  const t = useTranslations("organizationSettings.brand");
  return (
    <>
      <ImageField form={form} name="logoKey" />
      <ImageField form={form} name="coverKey" />
      <AccentField form={form} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField form={form} name="contactPhone" label={t("phone")} type="tel" />
        <TextField form={form} name="contactEmail" label={t("email")} type="email" />
      </div>
      <p className="-mt-4 text-xs text-muted-foreground">{t("contactHint")}</p>
    </>
  );
}
