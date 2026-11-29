/** Coarse, non-personal values only: never a name, email, phone number or free text. */
export type AnalyticsProps = Record<string, string | number | boolean>;

export type AnalyticsEvent = {
  /** Stable `<area>.<verb>` name, at most 50 characters (Umami's limit). */
  event: string;
  organizationId?: string;
  userId?: string;
  /** Where the work entered: `web`, `rest`, `mcp`, `system`, ... (`Surface` in `@bibi/logger`). */
  surface?: string;
  /** `user`, `ai`, `apiKey` or `system`. */
  actorType?: string;
  props?: AnalyticsProps;
};

export type AnalyticsProviderName = "umami" | "memory" | "noop";

export type AnalyticsProvider = {
  readonly name: AnalyticsProviderName;
  /** Fire and forget: resolves when sent or dropped, never rejects, never retries. */
  track(event: AnalyticsEvent): Promise<void>;
};
