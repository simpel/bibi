"use client";

import type { QuoteDto } from "@bibi/core";
import { Button } from "@bibi/ui";
import { CheckIcon, RotateCcwIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { CopyQuoteLinkButton } from "./copy-quote-link-button";
import type { QuoteAbilities } from "./quote-abilities";
import { QUIET_LINK, QuoteCommand } from "./quote-command";
import { QuoteDialog } from "./quote-dialog";
import type { QuoteSendInfo } from "./quote-send-info";
import { RestoreQuoteVersion } from "./restore-quote-version";
import { SendQuoteButton } from "./send-quote-button";

export type QuoteNextStepActionsProps = {
  quote: QuoteDto;
  can: QuoteAbilities;
  sendInfo: QuoteSendInfo;
};

/** The answers to the card's question, as buttons; what the quote's status allows now. */
function Answers({ quote, can, sendInfo }: QuoteNextStepActionsProps) {
  const t = useTranslations("quote.nextStep");
  const superseded = quote.quoteStatus === "SUPERSEDED";
  const changesAsked = quote.quoteStatus === "CHANGES_REQUESTED";
  return (
    <div className="flex flex-wrap gap-2">
      {can.send ? <SendQuoteButton quote={quote} contactEmail={sendInfo.contactEmail} /> : null}
      {can.revise && changesAsked ? (
        <QuoteCommand quote={quote} command="revise" variant="default" />
      ) : null}
      {can.copyLink ? <CopyQuoteLinkButton quote={quote} /> : null}
      {can.reopen ? (
        <QuoteCommand quote={quote} command="reopen" icon={<RotateCcwIcon />} variant="default" />
      ) : null}
      {can.accept ? (
        <QuoteCommand
          quote={quote}
          command={superseded ? "choose" : "accept"}
          icon={<CheckIcon />}
          label={superseded ? undefined : t("accepted")}
          variant={superseded ? "outline" : "default"}
        />
      ) : null}
      {can.decline && !superseded ? (
        <QuoteCommand quote={quote} command="decline" icon={<XIcon />} label={t("declined")} />
      ) : null}
    </div>
  );
}

/**
 * The next-step card's buttons: the answers to its question, then the rare commands as quiet
 * links (edit, new version, restore, decline a replaced version, expire).
 */
export function QuoteNextStepActions({ quote, can, sendInfo }: QuoteNextStepActionsProps) {
  const t = useTranslations("quote");
  const [editing, setEditing] = useState(false);
  const superseded = quote.quoteStatus === "SUPERSEDED";
  const changesAsked = quote.quoteStatus === "CHANGES_REQUESTED";
  const quiet = [
    can.edit ? (
      <Button key="edit" variant="link" className={QUIET_LINK} onClick={() => setEditing(true)}>
        {t("edit")}
      </Button>
    ) : null,
    can.revise && !changesAsked ? (
      <QuoteCommand key="revise" quote={quote} command="revise" variant="link" />
    ) : null,
    can.restore && quote.versionId ? (
      <RestoreQuoteVersion key="restore" versionId={quote.versionId} quoteVersion={quote.version} />
    ) : null,
    can.decline && superseded ? (
      <QuoteCommand key="decline" quote={quote} command="decline" variant="link" />
    ) : null,
    can.expire ? <QuoteCommand key="expire" quote={quote} command="expire" variant="link" /> : null,
  ].filter(Boolean);
  return (
    <div className="grid gap-4">
      <Answers quote={quote} can={can} sendInfo={sendInfo} />
      {quiet.length > 0 ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">{quiet}</div>
      ) : null}
      {can.edit ? (
        <QuoteDialog
          target={{ id: quote.id }}
          quote={quote}
          validityDays={sendInfo.validityDays}
          open={editing}
          onOpenChange={setEditing}
        />
      ) : null}
    </div>
  );
}
