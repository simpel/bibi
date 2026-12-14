// Type-only: a bare `import "use-intl"` survives bundling as a runtime import, and apps that do not
// depend on use-intl (the worker) then crash on start.
import type {} from "use-intl";
import type { svMessages } from "./catalog";
import type { Locale } from "./routing";

/** Shape of the message catalogue; `sv` is the source of truth, `en` must match. */
export type Messages = typeof svMessages;
export type MessageNamespace = keyof Messages;

declare module "use-intl" {
  interface AppConfig {
    Locale: Locale;
    Messages: Messages;
  }
}
