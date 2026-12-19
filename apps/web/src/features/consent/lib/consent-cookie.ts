/** The visitor's answer to the analytics question, kept in a first-party cookie (spec: analytics.md). */
export type Consent = "granted" | "denied";

export const CONSENT_COOKIE = "bibi_consent";

/** Twelve months, then the banner asks again. */
const MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

type ParseConsentInput = { value: string | undefined };

/** The stored answer, or `undefined` when the visitor has not answered (or the cookie is not ours). */
export function parseConsent({ value }: ParseConsentInput): Consent | undefined {
  return value === "granted" || value === "denied" ? value : undefined;
}

type ReadConsentInput = { cookie: string };

/** The answer from a `document.cookie` string. */
export function readConsent({ cookie }: ReadConsentInput): Consent | undefined {
  const pair = cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${CONSENT_COOKIE}=`));
  return parseConsent({ value: pair?.slice(CONSENT_COOKIE.length + 1) });
}

type ConsentCookieInput = { consent: Consent; secure: boolean };

/** The `document.cookie` assignment that stores an answer for twelve months on this site. */
export function consentCookie({ consent, secure }: ConsentCookieInput): string {
  const flags = [
    `path=/`,
    `max-age=${MAX_AGE_SECONDS}`,
    "samesite=lax",
    ...(secure ? ["secure"] : []),
  ];
  return [`${CONSENT_COOKIE}=${consent}`, ...flags].join("; ");
}
