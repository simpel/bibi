import { useSyncExternalStore } from "react";

/** Below Tailwind's `md`: the phone layout with the bottom tab bar (design system: App frame). */
export const PHONE_QUERY = "(max-width: 767px)";

/** Whether the screen is phone-sized; false on the server, where nothing is measured. */
export function usePhoneScreen(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(PHONE_QUERY);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(PHONE_QUERY).matches,
    () => false,
  );
}
