"use client";

import type { SetupChecklist } from "@bibi/core";
import { createContext, type ReactNode, useContext } from "react";

const NONE: Promise<SetupChecklist | null> = Promise.resolve(null);
const SetupChecklistContext = createContext<Promise<SetupChecklist | null>>(NONE);

export type SetupChecklistProviderProps = {
  /** The checklist, still being read on the server (spec: setup-checklist). */
  checklist: Promise<SetupChecklist | null>;
  children: ReactNode;
};

/** Hands the shell's setup checklist read to the top bar's ring and the user menu. */
export function SetupChecklistProvider({ checklist, children }: SetupChecklistProviderProps) {
  return <SetupChecklistContext value={checklist}>{children}</SetupChecklistContext>;
}

/** The checklist promise; unwrap it with `use()` inside `Suspense`. */
export function useSetupChecklistPromise(): Promise<SetupChecklist | null> {
  return useContext(SetupChecklistContext);
}
