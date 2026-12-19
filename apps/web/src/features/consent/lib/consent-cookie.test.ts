import { describe, expect, it } from "vitest";
import { consentCookie, readConsent } from "./consent-cookie";

describe("consent cookie", () => {
  it("reads the stored answer among other cookies", () => {
    expect(readConsent({ cookie: "a=1; bibi_consent=granted; b=2" })).toBe("granted");
    expect(readConsent({ cookie: "bibi_consent=denied" })).toBe("denied");
  });

  it("is unanswered without the cookie or with a foreign value", () => {
    expect(readConsent({ cookie: "a=1" })).toBeUndefined();
    expect(readConsent({ cookie: "bibi_consent=yes" })).toBeUndefined();
  });

  it("is kept twelve months, secure only on https", () => {
    expect(consentCookie({ consent: "granted", secure: true })).toBe(
      "bibi_consent=granted; path=/; max-age=31536000; samesite=lax; secure",
    );
    expect(consentCookie({ consent: "denied", secure: false })).not.toContain("secure");
  });
});
