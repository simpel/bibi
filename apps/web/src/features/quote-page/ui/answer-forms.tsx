"use client";

import {
  PublicQuoteAcceptInputSchema,
  PublicQuoteRequestChangesInputSchema,
} from "@bibi/core/schemas";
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
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { CheckField } from "@/components/form/check-field";
import { TextField } from "@/components/form/text-field";
import { formSchema } from "@/lib/form-schema";
import { useRouter } from "@/lib/navigation";
import { useToastAction } from "@/lib/use-toast-action";
import { useZodMessages } from "@/lib/use-zod-messages";
import { answerErrorKey } from "../lib/answer-error";
import {
  acceptPublicQuoteAction,
  declinePublicQuoteAction,
  requestPublicQuoteChangesAction,
} from "../public-actions";

type DialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  token: string;
  organization: string;
};

/** The one hook every answer shares: one toast, an error in the customer's words, then reload. */
function useAnswer({
  success,
  onOpenChange,
}: {
  success: string;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations("quotePage");
  const common = useTranslations("common");
  const router = useRouter();
  const { run, pending } = useToastAction();
  const answer = ({ action }: { action: () => ReturnType<typeof acceptPublicQuoteAction> }) =>
    run({
      action,
      messages: { pending: common("sending"), success },
      errorMessage: ({ error }) => t(`errors.${answerErrorKey({ error })}`),
      onSuccess: () => {
        onOpenChange(false);
        router.refresh();
      },
    });
  return { answer, pending };
}

type FooterProps = { label: string; pending: boolean; onCancel: () => void; destructive?: boolean };

function AnswerFooter({ label, pending, onCancel, destructive }: FooterProps) {
  const common = useTranslations("common");
  return (
    <DialogFooter className="gap-2 sm:gap-0">
      <Button type="button" variant="outline" size="lg" onClick={onCancel}>
        {common("cancel")}
      </Button>
      <Button
        type="submit"
        size="lg"
        disabled={pending}
        variant={destructive ? "destructive" : "default"}
      >
        {label}
      </Button>
    </DialogFooter>
  );
}

type AcceptValues = { name: string; acceptTerms: boolean };

const acceptSchema = formSchema({
  schema: PublicQuoteAcceptInputSchema.pick({ name: true, acceptTerms: true }),
  toInput: ({ values }: { values: AcceptValues }) => values,
});

export type AcceptDialogProps = DialogProps & { chosenLineIds: string[] };

/** Accept: the customer types their full name and ticks the terms (ADR 0124). */
export function AcceptDialog({
  open,
  onOpenChange,
  token,
  organization,
  chosenLineIds,
}: AcceptDialogProps) {
  const t = useTranslations("quotePage");
  const { answer, pending } = useAnswer({ success: t("done.accepted"), onOpenChange });
  const form = useForm<AcceptValues, unknown, AcceptValues>({
    resolver: zodResolver(acceptSchema, useZodMessages()),
    defaultValues: { name: "", acceptTerms: false },
  });
  const submit = form.handleSubmit((values) =>
    answer({
      action: () =>
        acceptPublicQuoteAction({ token, name: values.name, acceptTerms: true, chosenLineIds }),
    }),
  );
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("acceptTitle")}</DialogTitle>
          <DialogDescription>{t("acceptDescription", { organization })}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={submit} noValidate className="grid gap-4">
            <TextField form={form} name="name" label={t("nameLabel")} autoComplete="name" />
            <CheckField form={form} name="acceptTerms" label={t("termsLabel")} />
            <AnswerFooter
              label={t("accept")}
              pending={pending}
              onCancel={() => onOpenChange(false)}
            />
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

type ChangesValues = { message: string };

const changesSchema = formSchema({
  schema: PublicQuoteRequestChangesInputSchema.pick({ message: true }),
  toInput: ({ values }: { values: ChangesValues }) => values,
});

/** Ask for changes: a required message; the version is final and staff send a new one. */
export function ChangesDialog({ open, onOpenChange, token, organization }: DialogProps) {
  const t = useTranslations("quotePage");
  const { answer, pending } = useAnswer({ success: t("done.changes"), onOpenChange });
  const form = useForm<ChangesValues, unknown, ChangesValues>({
    resolver: zodResolver(changesSchema, useZodMessages()),
    defaultValues: { message: "" },
  });
  const submit = form.handleSubmit(({ message }) =>
    answer({ action: () => requestPublicQuoteChangesAction({ token, message }) }),
  );
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("changesTitle")}</DialogTitle>
          <DialogDescription>{t("changesDescription", { organization })}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={submit} noValidate className="grid gap-4">
            <TextField form={form} name="message" label={t("messageLabel")} multiline rows={5} />
            <AnswerFooter
              label={t("changesSend")}
              pending={pending}
              onCancel={() => onOpenChange(false)}
            />
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

type DeclineValues = { reason: string };

/** Decline: an optional reason, then a confirming button. */
export function DeclineDialog({ open, onOpenChange, token, organization }: DialogProps) {
  const t = useTranslations("quotePage");
  const { answer, pending } = useAnswer({ success: t("done.declined"), onOpenChange });
  const form = useForm<DeclineValues>({ defaultValues: { reason: "" } });
  const submit = form.handleSubmit(({ reason }) =>
    answer({
      action: () =>
        declinePublicQuoteAction({ token, ...(reason.trim() ? { reason: reason.trim() } : {}) }),
    }),
  );
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("declineTitle")}</DialogTitle>
          <DialogDescription>{t("declineDescription", { organization })}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={submit} noValidate className="grid gap-4">
            <TextField form={form} name="reason" label={t("reasonLabel")} multiline rows={4} />
            <AnswerFooter
              destructive
              label={t("declineConfirm")}
              pending={pending}
              onCancel={() => onOpenChange(false)}
            />
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
