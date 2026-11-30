"use client";

import { createContext, type ReactNode, useContext } from "react";

export type UiLabels = {
  /** The screen-reader name of the close button in dialogs and sheets. */
  close: string;
};

const DEFAULT_LABELS: UiLabels = { close: "Close" };

const UiLabelsContext = createContext<UiLabels>(DEFAULT_LABELS);

export type UiLabelsProviderProps = { labels: UiLabels; children: ReactNode };

/** The app's own words for texts built into these components, so they follow the user's language. */
export function UiLabelsProvider({ labels, children }: UiLabelsProviderProps) {
  return <UiLabelsContext.Provider value={labels}>{children}</UiLabelsContext.Provider>;
}

/** The built-in texts; English without a provider (stories). */
export function useUiLabels(): UiLabels {
  return useContext(UiLabelsContext);
}

export type UiLabelProps = { name: keyof UiLabels };

/** One built-in text, readable from a server-compatible component such as a dialog. */
export function UiLabel({ name }: UiLabelProps) {
  return useUiLabels()[name];
}
