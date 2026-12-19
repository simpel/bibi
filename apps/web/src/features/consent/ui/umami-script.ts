import { type Consent, readConsent } from "../lib/consent-cookie";
import { keepsTitle, maskUrl } from "../lib/tracked-page";

/** Where the browser tracker is served and which Umami website it counts for. */
export type UmamiConfig = { origin: string; websiteId: string };

type Payload = { url?: string; referrer?: string; title?: string };

declare global {
  interface Window {
    bibiUmamiBeforeSend?: (type: string, payload: Payload) => Payload | false;
  }
}

const SCRIPT_ID = "bibi-umami";

/**
 * Every send is checked here: nothing leaves without consent (a withdrawn answer stops the loaded
 * tracker), secret path segments are masked, query and hash dropped, titles kept only on public pages.
 */
function beforeSend({ payload }: { payload: Payload }): Payload | false {
  const consent: Consent | undefined = readConsent({ cookie: document.cookie });
  if (consent !== "granted") return false;
  const origin = window.location.origin;
  const url = maskUrl({ url: payload.url, origin });
  const title = url && keepsTitle({ path: url }) ? payload.title : undefined;
  return { ...payload, url, referrer: maskUrl({ url: payload.referrer, origin }), title };
}

type LoadUmamiInput = { config: UmamiConfig };

/** Adds Umami's tracker to the page once; the send hook must exist before the script runs. */
export function loadUmami({ config }: LoadUmamiInput): void {
  if (document.getElementById(SCRIPT_ID)) return;
  // Umami calls the hook as (type, payload).
  window.bibiUmamiBeforeSend = (_type, payload) => beforeSend({ payload });
  const script = document.createElement("script");
  script.id = SCRIPT_ID;
  script.defer = true;
  script.src = new URL("/script.js", config.origin).toString();
  script.dataset.websiteId = config.websiteId;
  script.dataset.excludeSearch = "true";
  script.dataset.excludeHash = "true";
  script.dataset.beforeSend = "bibiUmamiBeforeSend";
  document.head.appendChild(script);
}
