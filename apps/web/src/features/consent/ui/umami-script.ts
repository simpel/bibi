import { type Consent, readConsent } from "../lib/consent-cookie";
import { keepsTitle, maskUrl } from "../lib/tracked-page";

/** Where the browser tracker is served and which Umami website it counts for. */
export type UmamiConfig = { origin: string; websiteId: string };

type Payload = { url?: string; referrer?: string; title?: string };

declare global {
  interface Window {
    bibiUmamiBeforeSend?: (type: string, payload: Payload) => Payload | false;
    /** Read by both of Umami's scripts; injected scripts cannot infer the host themselves. */
    umamiConfig?: { websiteId: string; hostUrl: string };
  }
}

const SCRIPT_ID = "bibi-umami";
const RECORDER_ID = "bibi-umami-recorder";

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
  const script = createScript({ config, id: SCRIPT_ID, file: "script.js" });
  script.dataset.excludeSearch = "true";
  script.dataset.excludeHash = "true";
  script.dataset.beforeSend = "bibiUmamiBeforeSend";
  document.head.appendChild(script);
}

/**
 * Adds Umami's replay and heatmap recorder once. It has no send hook, so it is never loaded on a page
 * whose URL carries a secret, and a page that has it reloads before it shows one (see the provider).
 */
export function loadRecorder({ config }: LoadUmamiInput): void {
  if (isRecorderLoaded()) return;
  document.head.appendChild(createScript({ config, id: RECORDER_ID, file: "recorder.js" }));
}

/** Whether the recorder runs on this page; only a full reload stops it. */
export function isRecorderLoaded(): boolean {
  return document.getElementById(RECORDER_ID) !== null;
}

type CreateScriptInput = LoadUmamiInput & { id: string; file: string };

function createScript({ config, id, file }: CreateScriptInput): HTMLScriptElement {
  window.umamiConfig = { websiteId: config.websiteId, hostUrl: config.origin };
  const script = document.createElement("script");
  script.id = id;
  script.defer = true;
  script.src = new URL(`/${file}`, config.origin).toString();
  script.dataset.websiteId = config.websiteId;
  return script;
}
