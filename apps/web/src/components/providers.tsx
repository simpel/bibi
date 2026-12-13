"use client";

import {
  AppLinkProvider,
  ContactLabelsProvider,
  Toaster,
  TooltipProvider,
  UiLabelsProvider,
} from "@bibi/ui";
import { useTranslations } from "next-intl";
import { ThemeProvider, useTheme } from "next-themes";
import type { ReactNode } from "react";
import { Link } from "@/lib/navigation";
import { usePhoneScreen } from "@/lib/use-phone-screen";

/** On phones toasts sit at the bottom, above the tab bar and the safe-area inset. */
const PHONE_TOAST_OFFSET = {
  bottom: "calc(var(--spacing-appbar) + env(safe-area-inset-bottom) + 0.5rem)",
};

function AppToaster() {
  const { resolvedTheme } = useTheme();
  const phone = usePhoneScreen();
  return (
    <Toaster
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      position={phone ? "bottom-center" : "top-center"}
      {...(phone ? { offset: PHONE_TOAST_OFFSET, mobileOffset: PHONE_TOAST_OFFSET } : {})}
    />
  );
}

/** The texts built into @bibi/ui components (the close button of dialogs and sheets). */
function UiLabels({ children }: { children: ReactNode }) {
  const t = useTranslations("common");
  return <UiLabelsProvider labels={{ close: t("close") }}>{children}</UiLabelsProvider>;
}

/** The words on every person's contact card, from the app's translations. */
function ContactLabels({ children }: { children: ReactNode }) {
  const t = useTranslations("contact.card");
  return (
    <ContactLabelsProvider
      labels={{
        ...{ phone: t("phone"), email: t("email"), copyFailed: t("copyFailed") },
        copy: ({ label }) => t("copy", { label: label.toLowerCase() }),
        copied: ({ label }) => t("copied", { label }),
      }}
    >
      {children}
    </ContactLabelsProvider>
  );
}

export type ProvidersProps = { children: ReactNode };

/**
 * Client-side providers: dark-class theming (next-themes), tooltips, toasts, contact words and the
 * scoped link that `@bibi/ui` links to app pages with.
 */
export function Providers({ children }: ProvidersProps) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
      <TooltipProvider>
        <AppLinkProvider link={Link}>
          <UiLabels>
            <ContactLabels>{children}</ContactLabels>
          </UiLabels>
        </AppLinkProvider>
        <AppToaster />
      </TooltipProvider>
    </ThemeProvider>
  );
}
