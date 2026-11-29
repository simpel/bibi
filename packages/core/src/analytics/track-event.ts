import { type AnalyticsProps, getAnalytics } from "@bibi/analytics";
import { getLogContext } from "@bibi/logger";

export type TrackEventInput = {
  event: string;
  organizationId?: string;
  userId?: string | null;
  actorType?: string;
  props?: AnalyticsProps;
};

/**
 * Fire-and-forget product analytics for emitters that are not operations (auth hooks, billing
 * transitions). The surface comes from the request's log context. Never throws, never awaits.
 */
export function trackEvent({
  event,
  organizationId,
  userId,
  actorType,
  props,
}: TrackEventInput): void {
  try {
    const surface = getLogContext()?.surface;
    // The seed and cleanup scripts are not usage: they never reach analytics.
    if (surface === "cli") return;
    void getAnalytics()
      .track({ event, organizationId, userId: userId ?? undefined, surface, actorType, props })
      .catch(() => undefined);
  } catch {
    // Analytics must never break the work it observes.
  }
}
