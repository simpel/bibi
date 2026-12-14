import { AsyncLocalStorage } from "node:async_hooks";
import { type AnalyticsProps, getAnalytics } from "@bibi/analytics";
import { getLogContext } from "@bibi/logger";

export type TrackEventInput = {
  event: string;
  organizationId?: string;
  userId?: string | null;
  actorType?: string;
  props?: AnalyticsProps;
};

type Pending = { event: TrackEventInput; surface: string | undefined };

const pending = new AsyncLocalStorage<Pending[]>();

function send({ event, surface }: Pending): void {
  try {
    const { userId, ...rest } = event;
    void getAnalytics()
      .track({ ...rest, userId: userId ?? undefined, surface })
      .catch(() => undefined);
  } catch {
    // Analytics must never break the work it observes.
  }
}

/**
 * Fire-and-forget product analytics for emitters that are not operations (auth hooks, billing
 * transitions). The surface comes from the request's log context. Inside a command's
 * transaction the event waits for the commit (`withCommitBoundAnalytics`), so a rolled-back
 * write never emits. Never throws, never awaits.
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
    const buffer = pending.getStore();
    const item = { event: { event, organizationId, userId, actorType, props }, surface };
    if (buffer) buffer.push(item);
    else send(item);
  } catch {
    // Analytics must never break the work it observes.
  }
}

export type WithCommitBoundAnalyticsInput<T> = { fn: () => Promise<T> };

/**
 * Holds every `trackEvent` made while `fn` runs and sends them only once it resolved (the
 * transaction committed); a throw (rollback) drops them. A nested call joins the outer buffer.
 */
export async function withCommitBoundAnalytics<T>({
  fn,
}: WithCommitBoundAnalyticsInput<T>): Promise<T> {
  if (pending.getStore()) return fn();
  const buffer: Pending[] = [];
  const value = await pending.run(buffer, fn);
  for (const item of buffer) send(item);
  return value;
}
