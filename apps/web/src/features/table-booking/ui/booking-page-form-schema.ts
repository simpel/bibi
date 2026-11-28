import type { BookingPageDto } from "@bibi/core/schemas";
import { BookingPageUpdateInputSchema } from "@bibi/core/schemas";
import type { z } from "zod";
import { blankToNull } from "@/lib/blank";
import { formSchema } from "@/lib/form-schema";

/** Raw values of the booking page form: strings, "" meaning empty. */
export type BookingPageFormValues = {
  slug: string;
  introSv: string;
  introEn: string;
  policySv: string;
  policyEn: string;
  /** One https origin per line. */
  embedOrigins: string;
  /** Ids of the lists guests count, in order. */
  guestListIds: string[];
};

const lines = ({ value }: { value: string }) =>
  value
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "");

/** Form strings → the shape core's `bookingPage.update` validates. */
export function bookingPageToInput({ values }: { values: BookingPageFormValues }) {
  return {
    slug: values.slug.trim(),
    intro: { sv: values.introSv.trim(), en: values.introEn.trim() },
    policy: { sv: values.policySv.trim(), en: values.policyEn.trim() },
    embedOrigins: lines({ value: values.embedOrigins }),
    guestListIds: values.guestListIds,
  };
}

/** Published is its own switch, so the form's schema leaves it out. */
export const bookingPageFormSchema = formSchema({
  schema: BookingPageUpdateInputSchema.omit({ published: true }),
  toInput: bookingPageToInput,
});

export type BookingPageFormOutput = z.output<typeof bookingPageFormSchema>;

export function bookingPageDefaults({ page }: { page: BookingPageDto }): BookingPageFormValues {
  return {
    slug: page.slug ?? "",
    introSv: page.intro.sv ?? "",
    introEn: page.intro.en ?? "",
    policySv: page.policy.sv ?? "",
    policyEn: page.policy.en ?? "",
    embedOrigins: page.embedOrigins.join("\n"),
    guestListIds: page.guestListIds,
  };
}
