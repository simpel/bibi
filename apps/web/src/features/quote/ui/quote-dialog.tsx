import type { QuoteDto } from "@bibi/core";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Form,
} from "@bibi/ui";
import { useTranslations } from "next-intl";
import { DateField } from "@/components/date-picker/date-field";
import { TextField } from "@/components/form/text-field";
import type { QuoteFormTarget } from "./quote-form-schema";
import { useQuoteForm } from "./use-quote-form";

type QuoteFormProps = {
  target: QuoteFormTarget;
  quote?: QuoteDto;
  /** The organization's validity in days: the default and the longest (ADR 0124); null = unknown. */
  validityDays: number | null;
  onDone: () => void;
};

function QuoteForm({ target, quote, validityDays, onDone }: QuoteFormProps) {
  const t = useTranslations("quote.fields");
  const common = useTranslations("common");
  const { form, submit, pending } = useQuoteForm({
    ...{ target, onDone, validityDays },
    ...(quote ? { quote } : {}),
  });
  return (
    <Form {...form}>
      <form onSubmit={submit} noValidate className="grid gap-4">
        <DateField form={form} name="validUntil" label={t("validUntil")} clearable />
        {validityDays === null ? null : (
          <p className="-mt-2 text-xs text-muted-foreground">
            {t("validUntilHint", { days: validityDays })}
          </p>
        )}
        <TextField form={form} name="terms" label={t("terms")} multiline />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onDone}>
            {common("cancel")}
          </Button>
          <Button type="submit" disabled={pending}>
            {common("save")}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}

export type QuoteDialogProps = Omit<QuoteFormProps, "onDone"> & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Create a quote for an order, or edit a draft: validity and terms (the lines are the order's). */
export function QuoteDialog({ open, onOpenChange, ...props }: QuoteDialogProps) {
  const t = useTranslations("quote");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{props.quote ? t("edit") : t("create")}</DialogTitle>
          <DialogDescription>{t("formDescription")}</DialogDescription>
        </DialogHeader>
        {open ? <QuoteForm {...props} onDone={() => onOpenChange(false)} /> : null}
      </DialogContent>
    </Dialog>
  );
}
