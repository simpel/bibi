"use client";

import type { QuoteDto } from "@bibi/core";
import {
  Button,
  Checkbox,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Label,
} from "@bibi/ui";
import { SendIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useRouter } from "@/lib/navigation";
import { useToastAction } from "@/lib/use-toast-action";
import { sendQuoteAction } from "../actions";
import type { QuoteSendInfo } from "./quote-send-info";

export type SendQuoteButtonProps = {
  quote: QuoteDto;
  contactEmail: QuoteSendInfo["contactEmail"];
};

/**
 * Sends the quote: the order's contact gets an email with the link to the quote page unless
 * staff untick "Email the customer" (default on), and share the link themselves.
 */
export function SendQuoteButton({ quote, contactEmail }: SendQuoteButtonProps) {
  const t = useTranslations("quote");
  const common = useTranslations("common");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [notify, setNotify] = useState(true);
  const { pending, run } = useToastAction();
  const noEmail = contactEmail === null;
  // Where the link goes, or why no email goes out (ADR 0124).
  const note = contactEmail
    ? t("sendOptions.notifyTo", { email: contactEmail })
    : t(noEmail ? "sendOptions.notifyNoEmail" : "sendOptions.notifyUnknown");
  const emailing = notify && !noEmail;
  const send = () =>
    run({
      action: () => sendQuoteAction({ id: quote.id, notify: emailing }),
      messages: {
        pending: common("sending"),
        success: emailing ? t("sent") : t("sentWithoutEmail"),
      },
      onSuccess: () => {
        setOpen(false);
        router.refresh();
      },
    });
  return (
    <>
      <Button onClick={() => setOpen(true)} disabled={pending}>
        <SendIcon />
        {t("send")}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("send")}</DialogTitle>
            <DialogDescription>{t("confirm.send", { version: quote.version })}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-1.5">
            <div className="flex items-center gap-2">
              <Checkbox
                id="quote-notify"
                checked={emailing}
                disabled={noEmail}
                onCheckedChange={(checked) => setNotify(checked === true)}
              />
              <Label htmlFor="quote-notify">{t("sendOptions.notify")}</Label>
            </div>
            <p className="text-sm text-muted-foreground">{note}</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              {common("cancel")}
            </Button>
            <Button disabled={pending} onClick={send}>
              {t("send")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
