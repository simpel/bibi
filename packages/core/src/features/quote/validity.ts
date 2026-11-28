import { ok, type Result } from "../../errors/result";
import type { OperationContext } from "../../operations/types";
import { invalid } from "../../shared/errors";
import { atDaysAhead } from "../../time/days-ahead";
import { nowOf } from "../../time/now";
import { effectiveTimeZone } from "../../time/time-zone";
import { DEFAULT_QUOTE_VALIDITY_DAYS } from "../organization-profile/retention";

type Ctx = { context: Pick<OperationContext, "db" | "now"> };

export type ResolveValidityInput = Ctx & { validUntil: Date | null };

/**
 * A quote's validity at send (ADR 0124): the organization's `quoteValidityDays` is the default
 * and the cap. Empty becomes the end of that day in the organization's zone (an order-level time,
 * ADR 0064); a later date, or one already past, is refused on `validUntil`.
 */
export async function resolveValidity({
  context,
  validUntil,
}: ResolveValidityInput): Promise<Result<Date>> {
  const profile = await context.db.organizationProfile.findFirst({
    select: { quoteValidityDays: true, timeZone: true },
  });
  const days = profile?.quoteValidityDays ?? DEFAULT_QUOTE_VALIDITY_DAYS;
  const now = nowOf({ context });
  const timeZone = effectiveTimeZone({ organization: profile });
  const latest = atDaysAhead({ now, days, time: "23:59", timeZone });
  if (!validUntil) return ok({ value: latest });
  if (validUntil <= now) {
    const message = "A quote needs a validity date in the future to be sent";
    return invalid({ message, issues: [{ path: "validUntil", message }] });
  }
  // A minute's slack: the end of the last day is 23:59:00, a picked date may carry seconds.
  if (validUntil.getTime() > latest.getTime() + 60_000) {
    const message = `A quote can be valid for at most ${days} days`;
    return invalid({ message, issues: [{ path: "validUntil", message }] });
  }
  return ok({ value: validUntil });
}
