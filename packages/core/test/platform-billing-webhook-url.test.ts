import { describe, expect, it } from "vitest";
import { billingWebhookUrl } from "../src/platform/billing/webhook-url";

describe("billingWebhookUrl", () => {
  it("returns the webhook URL on a public https origin", () => {
    expect(billingWebhookUrl({ origin: "https://app.bibi.se" })).toBe(
      "https://app.bibi.se/api/webhooks/stripe-billing",
    );
  });

  it.each([
    "http://app.bibi.se",
    "https://localhost:3330",
    "https://bibi.localhost",
    "https://bibi.test",
    "https://127.0.0.1:3330",
    "https://[::1]:3330",
  ])("returns null for %s, which Stripe cannot reach", (origin) => {
    expect(billingWebhookUrl({ origin })).toBeNull();
  });
});
