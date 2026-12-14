import type { AnalyticsEvent, AnalyticsProvider } from "./analytics-provider";

export type MemoryAnalyticsProvider = AnalyticsProvider & { readonly events: AnalyticsEvent[] };

/** Records events in memory, for tests. */
export function createMemoryProvider(): MemoryAnalyticsProvider {
  const events: AnalyticsEvent[] = [];
  return {
    name: "memory",
    events,
    track: async (event) => {
      events.push(event);
    },
  };
}
