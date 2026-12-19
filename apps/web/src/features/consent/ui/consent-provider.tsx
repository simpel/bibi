"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname } from "@/lib/navigation";
import { type Consent, consentCookie } from "../lib/consent-cookie";
import { hasSecret } from "../lib/tracked-page";
import { ConsentBanner } from "./consent-banner";
import { isRecorderLoaded, loadRecorder, loadUmami, type UmamiConfig } from "./umami-script";

type ConsentContextValue = {
  /** Whether analytics are configured at all; without them there is nothing to ask. */
  available: boolean;
  consent: Consent | undefined;
  openSettings: () => void;
};

const ConsentContext = createContext<ConsentContextValue | null>(null);

export type ConsentProviderProps = {
  /** The answer read from the cookie on the server, so the banner does not flash. */
  initialConsent: Consent | undefined;
  /** Unset when Umami is not configured: then nothing is asked and nothing is loaded. */
  umami: UmamiConfig | undefined;
  children: ReactNode;
};

/** Asks once for analytics consent and loads the page tracker and recorder only after a yes (spec: analytics.md). */
export function ConsentProvider({ initialConsent, umami, children }: ConsentProviderProps) {
  const [consent, setConsent] = useState(initialConsent);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const pathname = usePathname();
  // Umami's scripts live outside React: added once consent is given, the recorder never on a secret link.
  useEffect(() => {
    if (!umami || consent !== "granted" || !pathname) return;
    loadUmami({ config: umami });
    const secret = hasSecret({ path: window.location.pathname });
    if (!secret) loadRecorder({ config: umami });
    else if (isRecorderLoaded()) window.location.reload();
  }, [umami, consent, pathname]);

  const choose = useCallback((next: Consent) => {
    // biome-ignore lint/suspicious/noDocumentCookie: the Cookie Store API is missing in older Safari and Firefox.
    document.cookie = consentCookie({
      consent: next,
      secure: window.location.protocol === "https:",
    });
    // The recorder cannot be stopped in place: a withdrawn answer reloads the page without it.
    if (next === "denied" && isRecorderLoaded()) window.location.reload();
    setConsent(next);
    setSettingsOpen(false);
  }, []);

  const openSettings = useCallback(() => setSettingsOpen(true), []);
  const available = Boolean(umami);
  const value = useMemo(
    () => ({ available, consent, openSettings }),
    [available, consent, openSettings],
  );
  const asking = available && (consent === undefined || settingsOpen);

  return (
    <ConsentContext.Provider value={value}>
      {children}
      {asking ? <ConsentBanner consent={consent} onChoose={choose} /> : null}
    </ConsentContext.Provider>
  );
}

/** The visitor's answer and a way to show the question again ("Cookie settings"). */
export function useConsent(): ConsentContextValue {
  return (
    useContext(ConsentContext) ?? { available: false, consent: undefined, openSettings: () => {} }
  );
}
