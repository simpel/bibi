import { getEnv } from "@bibi/config";
import { describe, expect, it } from "vitest";
import { analyticsFromEnv, createMemoryProvider, getAnalytics, setAnalytics } from "../src";

describe("analyticsFromEnv", () => {
  it("is a no-op when Umami is not configured", () => {
    const env = { ...getEnv(), UMAMI_ORIGIN: undefined, UMAMI_WEBSITE_ID: undefined };
    expect(analyticsFromEnv({ env }).name).toBe("noop");
  });

  it("selects Umami when the origin and website id are set", () => {
    const env = { ...getEnv(), UMAMI_ORIGIN: "https://stats.example.test", UMAMI_WEBSITE_ID: "w" };
    expect(analyticsFromEnv({ env }).name).toBe("umami");
  });

  it("lets a test override the provider and restore it", () => {
    const memory = createMemoryProvider();
    setAnalytics({ provider: memory });
    expect(getAnalytics()).toBe(memory);
    setAnalytics({ provider: undefined });
    expect(getAnalytics()).not.toBe(memory);
  });
});
