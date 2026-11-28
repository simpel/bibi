"use client";

import type { PublicQuoteDto } from "@bibi/core/schemas";
import { Button } from "@bibi/ui";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useNumberFormat } from "@/lib/number/use-number-format";
import { chosenLineIds, pickedTotals, type QuotePicks, quoteBlocks } from "../lib/quote-picks";
import { AcceptDialog, ChangesDialog, DeclineDialog } from "./answer-forms";
import { QuoteLines } from "./quote-lines";
import { QuoteTotals } from "./quote-totals";

export type OpenQuoteProps = {
  token: string;
  quote: Pick<PublicQuoteDto, "lines" | "groups" | "totals" | "terms"> & { organization: string };
};

type Answer = "accept" | "changes" | "decline" | null;

/**
 * An open quote (ADR 0124): the lines with one choice per open option group, the totals that
 * follow the picks, the terms and the three answers. The picks are the only state; a server
 * action answers and the page reloads into the outcome.
 */
export function OpenQuote({ token, quote }: OpenQuoteProps) {
  const t = useTranslations("quotePage");
  const numbers = useNumberFormat();
  const [picks, setPicks] = useState<QuotePicks>({});
  const [answer, setAnswer] = useState<Answer>(null);
  const money = ({ minor }: { minor: number }) => numbers.money({ minor });
  const chosen = chosenLineIds({ groups: quote.groups, picks });
  const dialog = {
    token,
    organization: quote.organization,
    // Closing the dialog drops the answer in progress.
    onOpenChange: (open: boolean) => setAnswer(open ? answer : null),
  };
  return (
    <>
      <QuoteLines
        blocks={quoteBlocks(quote)}
        money={money}
        picks={picks}
        onPick={({ groupId, lineId }) => setPicks((current) => ({ ...current, [groupId]: lineId }))}
      />
      <QuoteTotals totals={pickedTotals({ ...quote, picks })} money={money} />
      {quote.terms ? (
        <section className="grid gap-1">
          <h2 className="text-sm text-muted-foreground">{t("terms")}</h2>
          <p className="whitespace-pre-wrap break-words text-sm">{quote.terms}</p>
        </section>
      ) : null}
      <div className="grid gap-3">
        <Button size="xl" disabled={chosen === null} onClick={() => setAnswer("accept")}>
          {t("accept")}
        </Button>
        {chosen === null ? (
          <p className="text-center text-sm text-muted-foreground">{t("pickAll")}</p>
        ) : null}
        <div className="grid gap-3 sm:grid-cols-2">
          <Button variant="outline" size="lg" onClick={() => setAnswer("changes")}>
            {t("changes")}
          </Button>
          <Button variant="outline" size="lg" onClick={() => setAnswer("decline")}>
            {t("decline")}
          </Button>
        </div>
      </div>
      <AcceptDialog {...dialog} open={answer === "accept"} chosenLineIds={chosen ?? []} />
      <ChangesDialog {...dialog} open={answer === "changes"} />
      <DeclineDialog {...dialog} open={answer === "decline"} />
    </>
  );
}
