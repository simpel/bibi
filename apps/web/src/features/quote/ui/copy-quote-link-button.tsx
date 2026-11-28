"use client";

import type { QuoteDto } from "@bibi/core";
import { Button, toast } from "@bibi/ui";
import { LinkIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTransition } from "react";
import { copyToClipboard } from "@/lib/copy-to-clipboard";
import { getQuoteLinkAction } from "../actions";

export type CopyQuoteLinkButtonProps = {
  quote: QuoteDto;
  variant?: "outline" | "link";
};

/**
 * Copies the customer's quote page link (`quote.link`, ADR 0124), for staff who send it
 * themselves. The link is read on click, never kept on the page: anyone who has it can answer.
 */
export function CopyQuoteLinkButton({ quote, variant = "outline" }: CopyQuoteLinkButtonProps) {
  const t = useTranslations("quote.nextStep");
  const [pending, startTransition] = useTransition();
  const copy = () =>
    startTransition(async () => {
      const result = await getQuoteLinkAction({ id: quote.id });
      if (!result.ok) return void toast.error(t("linkFailed"));
      if (!result.value.url) return void toast.error(t("noLink"));
      return copyToClipboard({
        value: result.value.url,
        messages: { copied: t("linkCopied"), copyFailed: t("linkFailed") },
      });
    });
  return (
    <Button variant={variant} disabled={pending} onClick={copy}>
      <LinkIcon />
      {t("copyLink")}
    </Button>
  );
}
