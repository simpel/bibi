import type { AnalyticsProvider } from "./analytics-provider";

/** Drops every event. Used whenever `UMAMI_ORIGIN` is unset. */
export function createNoopProvider(): AnalyticsProvider {
  return { name: "noop", track: async () => {} };
}
