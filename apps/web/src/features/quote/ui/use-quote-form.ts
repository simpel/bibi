import type { QuoteDto } from "@bibi/core";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { useRouter } from "@/lib/navigation";
import { quoteRoute } from "@/lib/routes";
import { useFormAction } from "@/lib/use-form-action";
import { useZodMessages } from "@/lib/use-zod-messages";
import { createQuoteAction, updateQuoteAction } from "../actions";
import {
  type QuoteFormOutput,
  type QuoteFormTarget,
  type QuoteFormValues,
  quoteFormDefaults,
  quoteFormSchema,
} from "./quote-form-schema";

export type UseQuoteFormInput = {
  target: QuoteFormTarget;
  quote?: QuoteDto;
  validityDays: number | null;
  onDone: () => void;
};

/** `quote.create` (then opens the quote) or `quote.update` of a draft's validity and terms. */
export function useQuoteForm({ target, quote, validityDays, onDone }: UseQuoteFormInput) {
  const t = useTranslations("quote");
  const tf = useTranslations("quote.fields");
  const common = useTranslations("common");
  const router = useRouter();
  const form = useForm<QuoteFormValues, unknown, QuoteFormOutput>({
    resolver: zodResolver(quoteFormSchema({ target }), useZodMessages()),
    defaultValues: quoteFormDefaults({ quote }),
  });
  const { submit, pending } = useFormAction({
    form,
    action: ({ values }) =>
      "id" in values ? updateQuoteAction({ input: values }) : createQuoteAction({ input: values }),
    messages: { pending: common("saving"), success: quote ? t("saved") : t("created") },
    // The cap is the organization's validity (ADR 0124): say it on the field, not "invalid".
    onError: ({ error }) => {
      const tooLate = error.issues.some(({ path }) => path === "validUntil");
      if (tooLate && validityDays !== null) {
        form.setError("validUntil", { message: tf("validUntilTooLate", { days: validityDays }) });
      }
    },
    onSuccess: ({ value }) => {
      onDone();
      if (quote) router.refresh();
      else router.push(quoteRoute({ id: value.id }));
    },
  });
  return { form, submit, pending };
}
