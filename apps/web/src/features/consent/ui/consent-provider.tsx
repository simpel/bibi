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
import { type Consent, consentCookie } from "../lib/consent-cookie";
import { ConsentBanner } from "./consent-banner";
import { loadUmami, type UmamiConfig } from "./umami-script";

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

/** Asks once for analytics consent and loads the page tracker only after a yes (spec: analytics.md). */
export function ConsentProvider({ initialConsent, umami, children }: ConsentProviderProps) {
  const [consent, setConsent] = useState(initialConsent);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // The third-party tracker script lives outside React; it is added once consent is given.
  useEffect(() => {
    if (umami && consent === "granted") loadUmami({ config: umami });
  }, [umami, consent]);

  const choose = useCallback((next: Consent) => {
    // biome-ignore lint/suspicious/noDocumentCookie: the Cookie Store API is missing in older Safari and Firefox.
    document.cookie = consentCookie({
      consent: next,
      secure: window.location.protocol === "https:",
    });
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
