import {
  type MessageNamespace,
  type Messages,
  pickMessages,
  resolveLocale,
  svMessages,
} from "@bibi/i18n";

/** Namespaces required by root `[locale]/layout.tsx`, `error.tsx`, `not-found.tsx`, and `Providers`. */
export const ROOT_NAMESPACES = [
  "common",
  "errors",
  "contact",
  "dev",
] as const satisfies readonly MessageNamespace[];

/** Namespaces required by client components under `(auth)`. */
export const AUTH_NAMESPACES = [
  ...ROOT_NAMESPACES,
  "auth",
  "role",
  "profile",
] as const satisfies readonly MessageNamespace[];

/** Namespaces required by client components under `(docs)`: `/support` and `/developers`. */
export const DOCS_NAMESPACES = [
  ...ROOT_NAMESPACES,
  "nav",
  "docs",
] as const satisfies readonly MessageNamespace[];

/** Namespaces required by client components under `(welcome)` and `[org]/welcome`. */
export const WELCOME_NAMESPACES = [
  ...ROOT_NAMESPACES,
  "welcome",
  "auth",
  "role",
  "timeZone",
  "organizationSettings",
  "phone",
  "country",
] as const satisfies readonly MessageNamespace[];

/** Namespaces required by client components under `[org]/billing`. */
export const BILLING_NAMESPACES = [
  ...ROOT_NAMESPACES,
  "billing",
  "welcome",
] as const satisfies readonly MessageNamespace[];

/** Namespaces required by client components under `(mothership)/mothership`. */
export const MOTHERSHIP_NAMESPACES = [
  ...ROOT_NAMESPACES,
  "admin",
  "auth",
  "billing",
  "nav",
  "shell",
] as const satisfies readonly MessageNamespace[];

/** Namespaces required by client components under `(public)/book`: the guest booking pages. */
export const BOOKING_NAMESPACES = [
  ...ROOT_NAMESPACES,
  "guestBooking",
  "phone",
  "country",
] as const satisfies readonly MessageNamespace[];

/** Namespaces required by client components under `(public)/quote`: the customer's quote page. */
export const QUOTE_NAMESPACES = [
  ...ROOT_NAMESPACES,
  "quotePage",
] as const satisfies readonly MessageNamespace[];

/** Namespaces belonging exclusively to non-`(app)` surfaces that are never shipped to `(app)` clients. */
export const NON_APP_NAMESPACES = [
  "admin",
  "docs",
  "welcome",
  "site",
  "support",
  "guestBooking",
  "quotePage",
] as const satisfies readonly MessageNamespace[];

const nonAppSet = new Set<string>(NON_APP_NAMESPACES);

/** Namespaces provided to `[org]/(app)` client components. */
export const APP_NAMESPACES: readonly MessageNamespace[] = (
  Object.keys(svMessages) as MessageNamespace[]
).filter((ns) => !nonAppSet.has(ns));

export type PickSurfaceMessagesInput = {
  locale: string;
  namespaces: readonly MessageNamespace[];
};

/** Resolves `locale` and picks the requested surface's messages for `NextIntlClientProvider`. */
export function pickSurfaceMessages({
  locale,
  namespaces,
}: PickSurfaceMessagesInput): Partial<Messages> {
  return pickMessages({ locale: resolveLocale({ value: locale }), namespaces });
}
