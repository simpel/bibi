import { describe, expect, it } from "vitest";
import { hasSecret, keepsTitle, maskPath, maskUrl } from "./tracked-page";

describe("maskPath", () => {
  it.each([
    ["/sv/pay/abc123", "/sv/pay/[token]"],
    ["/en/quote/abc123?x=1", "/en/quote/[token]"],
    ["/sv/book/manage/tok", "/sv/book/manage/[token]"],
    ["/sv/accept-invitation/inv1", "/sv/accept-invitation/[token]"],
    ["/sv/welcome/join/CODE/more", "/sv/welcome/join/[token]"],
    ["/pay/abc", "/pay/[token]"],
  ])("masks the secret in %s", (path, expected) => {
    expect(maskPath({ path })).toBe(expected);
  });

  it.each([
    ["/sv", "/sv"],
    ["/sv/book/venue-slug", "/sv/book/venue-slug"],
    ["/sv/acme/orders/ord1#lines", "/sv/acme/orders/ord1"],
    ["/sv/pay", "/sv/pay"],
  ])("keeps %s", (path, expected) => {
    expect(maskPath({ path })).toBe(expected);
  });
});

describe("keepsTitle", () => {
  it.each([
    ["/sv", true],
    ["/en/support/billing", true],
    ["/sv/book/venue", true],
    ["/sv/book/manage/tok", false],
    ["/sv/pay/tok", false],
    ["/sv/acme/orders/ord1", false],
    ["/sv/acme", false],
  ])("%s → %s", (path, expected) => {
    expect(keepsTitle({ path })).toBe(expected);
  });
});

describe("maskUrl", () => {
  const origin = "https://app.bibi.se";

  it("masks a URL on this site", () => {
    expect(maskUrl({ url: "https://app.bibi.se/sv/pay/tok?s=1", origin })).toBe("/sv/pay/[token]");
  });

  it("reduces another site's URL to its origin", () => {
    expect(maskUrl({ url: "https://venue.se/menu?guest=anna", origin })).toBe("https://venue.se");
  });

  it("passes an empty referrer through", () => {
    expect(maskUrl({ url: "", origin })).toBe("");
  });
});

describe("hasSecret", () => {
  it("is true on links that carry a token", () => {
    expect(hasSecret({ path: "/sv/pay/tok" })).toBe(true);
    expect(hasSecret({ path: "/sv/book/manage/tok" })).toBe(true);
  });

  it("is false elsewhere", () => {
    expect(hasSecret({ path: "/sv/book/venue" })).toBe(false);
    expect(hasSecret({ path: "/sv/acme/orders/ord1" })).toBe(false);
  });
});
