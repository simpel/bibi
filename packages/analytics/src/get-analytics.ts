import { type Env, getEnv } from "@bibi/config";
import type { AnalyticsProvider } from "./analytics-provider";
import { createNoopProvider } from "./noop-provider";
import { createUmamiProvider } from "./umami/create-umami-provider";

let configured: AnalyticsProvider | undefined;
let override: AnalyticsProvider | undefined;

export type AnalyticsFromEnvInput = { env: Env };

/** Umami when `UMAMI_ORIGIN` and `UMAMI_WEBSITE_ID` are set (config requires them together), else a no-op. */
export function analyticsFromEnv({ env }: AnalyticsFromEnvInput): AnalyticsProvider {
  if (!env.UMAMI_ORIGIN || !env.UMAMI_WEBSITE_ID) return createNoopProvider();
  return createUmamiProvider({
    origin: env.UMAMI_ORIGIN,
    websiteId: env.UMAMI_WEBSITE_ID,
    hostname: new URL(env.WEB_ORIGIN).hostname,
  });
}

/** The process-wide provider: a test override if set, otherwise the env-selected adapter. */
export function getAnalytics(): AnalyticsProvider {
  if (override) return override;
  configured ??= analyticsFromEnv({ env: getEnv() });
  return configured;
}

export type SetAnalyticsInput = { provider: AnalyticsProvider | undefined };

/** Replaces the env-selected adapter (tests). Pass `undefined` to restore it. */
export function setAnalytics({ provider }: SetAnalyticsInput): void {
  override = provider;
}
