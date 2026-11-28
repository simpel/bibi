import type { DateTimeFormat, PublicQuoteDto } from "@bibi/core/schemas";
import { Alert, AlertDescription, AlertTitle, Button } from "@bibi/ui";
import {
  CheckCircle2Icon,
  CircleXIcon,
  ClockIcon,
  MessageSquareIcon,
  RefreshCwIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";

export type QuoteOutcomeProps = { quote: PublicQuoteDto; format: DateTimeFormat };

/** How the quote stands once it is not open: answered, expired or replaced (ADR 0124). */
export function QuoteOutcome({ quote, format }: QuoteOutcomeProps) {
  const t = useTranslations("quotePage");
  const organization = quote.brand.organizationName;
  const at = ({ instant }: { instant: Date }) =>
    format.dateTime({ instant, timeZone: quote.timeZone });
  const base = { organization };
  switch (quote.state) {
    case "OPEN":
      return null;
    case "ACCEPTED":
      return (
        <Alert>
          <CheckCircle2Icon />
          <AlertTitle>{t("outcome.accepted.title")}</AlertTitle>
          <AlertDescription>
            {t("outcome.accepted.description", {
              ...base,
              name: quote.acceptedByName ?? "",
              date: quote.answeredAt ? at({ instant: quote.answeredAt }) : "",
            })}
          </AlertDescription>
        </Alert>
      );
    case "CHANGES_REQUESTED":
      return (
        <Alert>
          <MessageSquareIcon />
          <AlertTitle>{t("outcome.changesRequested.title")}</AlertTitle>
          <AlertDescription>{t("outcome.changesRequested.description", base)}</AlertDescription>
        </Alert>
      );
    case "DECLINED":
      return (
        <Alert>
          <CircleXIcon />
          <AlertTitle>{t("outcome.declined.title")}</AlertTitle>
          <AlertDescription>{t("outcome.declined.description", base)}</AlertDescription>
        </Alert>
      );
    case "EXPIRED":
      return (
        <Alert variant="warning">
          <ClockIcon />
          <AlertTitle>{t("outcome.expired.title")}</AlertTitle>
          <AlertDescription>
            {t("outcome.expired.description", { ...base, date: at({ instant: quote.validUntil }) })}
          </AlertDescription>
        </Alert>
      );
    case "SUPERSEDED":
      return (
        <Alert variant="warning">
          <RefreshCwIcon />
          <AlertTitle>{t("outcome.superseded.title")}</AlertTitle>
          <AlertDescription className="grid gap-3">
            <span>{t("outcome.superseded.description", base)}</span>
            {quote.newerUrl ? (
              <Button asChild size="lg" className="w-full sm:w-auto">
                <a href={quote.newerUrl}>{t("outcome.superseded.open")}</a>
              </Button>
            ) : (
              <span>{t("outcome.superseded.none", base)}</span>
            )}
          </AlertDescription>
        </Alert>
      );
  }
}
