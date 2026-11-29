import { getLogger } from "@bibi/logger";
import type { AnalyticsEvent, AnalyticsProvider } from "../analytics-provider";

/** Umami rejects a request without a browser-like User-Agent (server-side sending guide). */
const USER_AGENT = "Mozilla/5.0 (Server)";
const TIMEOUT_MS = 2000;

export type CreateUmamiProviderInput = {
  /** `scheme://host[:port]` of the Umami instance; `/api/send` is built from it. */
  origin: string;
  websiteId: string;
  /** Host shown in Umami's reports (the app's own host). */
  hostname: string;
  /** Injected in tests. */
  fetcher?: typeof fetch;
};

export type UmamiPayloadInput = {
  event: AnalyticsEvent;
  websiteId: string;
  hostname: string;
};

/** The `/api/send` body for one event. The distinct id is the user, else the organization. */
export function umamiPayload({ event, websiteId, hostname }: UmamiPayloadInput) {
  const id = event.userId ?? (event.organizationId ? `org:${event.organizationId}` : undefined);
  return {
    type: "event",
    payload: {
      website: websiteId,
      hostname,
      language: "en",
      url: `/${event.surface ?? "system"}`,
      name: event.event,
      ...(id ? { id } : {}),
      data: {
        ...(event.organizationId ? { orgId: event.organizationId } : {}),
        surface: event.surface ?? "system",
        actor: event.actorType ?? "system",
        ...event.props,
      },
    },
  };
}

/** Sends events to a self-hosted Umami. Failures are logged by event name and dropped. */
export function createUmamiProvider({
  origin,
  websiteId,
  hostname,
  fetcher = fetch,
}: CreateUmamiProviderInput): AnalyticsProvider {
  return {
    name: "umami",
    track: async (event) => {
      try {
        const response = await fetcher(`${origin}/api/send`, {
          method: "POST",
          headers: { "content-type": "application/json", "user-agent": USER_AGENT },
          body: JSON.stringify(umamiPayload({ event, websiteId, hostname })),
          signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        if (!response.ok) failed({ event, reason: `status ${response.status}` });
      } catch (cause) {
        failed({ event, reason: cause instanceof Error ? cause.name : "error" });
      }
    },
  };
}

type FailedInput = { event: AnalyticsEvent; reason: string };

function failed({ event, reason }: FailedInput): void {
  getLogger().warn({
    event: "analytics.failed",
    provider: "umami",
    analyticsEvent: event.event,
    reason,
  });
}
