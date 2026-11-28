import {
  Checkbox,
  FormControl,
  FormController,
  FormDescription,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Label,
} from "@bibi/ui";
import { useTranslations } from "next-intl";
import type { UseFormReturn } from "react-hook-form";
import { TextField } from "@/components/form/text-field";
import { Link } from "@/lib/navigation";
import { ROUTES } from "@/lib/routes";
import type { BookingPageFormOutput, BookingPageFormValues } from "./booking-page-form-schema";

type Form = UseFormReturn<BookingPageFormValues, unknown, BookingPageFormOutput>;

function SlugField({ form }: { form: Form }) {
  const t = useTranslations("tableBooking.page");
  const slug = form.watch("slug");
  return (
    <FormController
      control={form.control}
      name="slug"
      render={({ field }) => (
        <FormItem>
          <FormLabel>{t("slug")}</FormLabel>
          <FormControl>
            <Input {...field} autoComplete="off" />
          </FormControl>
          <FormDescription>{t("slugHint", { address: `/book/${slug || "…"}` })}</FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

/** Logo, cover, colour and contact details live under Brand (ADR 0124): point there. */
function BrandNote() {
  const t = useTranslations("tableBooking.page");
  return (
    <p className="text-sm text-muted-foreground">
      {t("brandHint")}{" "}
      <Link href={ROUTES.adminBrand} className="underline">
        {t("brandLink")}
      </Link>
    </p>
  );
}

type ListsFieldProps = { form: Form; lists: { id: string; name: string }[] };

/** Which of the organization's lists guests count when booking; saved with the form. */
function GuestListsField({ form, lists }: ListsFieldProps) {
  const t = useTranslations("tableBooking.page");
  return (
    <FormController
      control={form.control}
      name="guestListIds"
      render={({ field }) => (
        <FormItem>
          <FormLabel>{t("guestLists")}</FormLabel>
          {lists.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("guestListsNone")}</p>
          ) : (
            <div className="grid gap-2">
              {lists.map(({ id, name }) => (
                <div key={id} className="flex items-center gap-2 text-sm">
                  <Checkbox
                    id={`guest-list-${id}`}
                    checked={field.value.includes(id)}
                    onCheckedChange={(checked) =>
                      field.onChange(
                        checked === true
                          ? [...field.value, id]
                          : field.value.filter((value) => value !== id),
                      )
                    }
                  />
                  <Label htmlFor={`guest-list-${id}`} className="font-normal">
                    {name}
                  </Label>
                </div>
              ))}
            </div>
          )}
          <FormDescription>{t("guestListsHint")}</FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

/** The fields of the booking page form, in reading order. */
export function BookingPageFields({ form, lists }: ListsFieldProps) {
  const t = useTranslations("tableBooking.page");
  return (
    <>
      <SlugField form={form} />
      <BrandNote />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField form={form} name="introSv" label={t("introSv")} multiline rows={4} />
        <TextField form={form} name="introEn" label={t("introEn")} multiline rows={4} />
        <TextField form={form} name="policySv" label={t("policySv")} multiline rows={4} />
        <TextField form={form} name="policyEn" label={t("policyEn")} multiline rows={4} />
      </div>
      <TextField
        form={form}
        name="embedOrigins"
        label={t("embedOrigins")}
        multiline
        rows={3}
        placeholder="https://example.com"
      />
      <p className="-mt-4 text-xs text-muted-foreground">{t("embedOriginsHint")}</p>
      <GuestListsField form={form} lists={lists} />
    </>
  );
}
