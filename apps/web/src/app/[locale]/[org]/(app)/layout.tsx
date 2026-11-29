import { isPlatformAdmin } from "@bibi/auth";
import { resolveLocale } from "@bibi/i18n";
import { NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { TablePreferencesProvider } from "@/components/data-table/table-preferences-provider";
import { dismissedHints, HELP_DISMISSED_PREFIX } from "@/components/help/help-hints";
import { HelpProvider } from "@/components/help/help-provider";
import { canOpenAdmin } from "@/components/shell/admin-items";
import { AppShell } from "@/components/shell/app-shell";
import { loadBillingGate } from "@/features/billing/load-billing-gate";
import { AppPinnedBookings } from "@/features/calendar/ui/app-pinned-bookings";
import { loadNeedsYou } from "@/features/my-work/load-needs-you";
import { loadLiveCounts } from "@/features/notification/load-live-counts";
import { loadHasDiningRooms } from "@/features/reservation/load-has-dining-rooms";
import { loadSetupChecklist } from "@/features/setup-checklist/load-setup-checklist";
import { loadUserPreferences } from "@/features/user-preference/load";
import { welcomePath } from "@/features/welcome/lib/welcome-step";
import { mustWelcomeFirst } from "@/features/welcome/load-welcome-gate";
import { APP_NAMESPACES, pickSurfaceMessages } from "@/i18n/surface-messages";
import { redirect } from "@/lib/navigation";
import { TABLE_COLUMNS_PREFIX } from "@/lib/table-preferences";
import { getCallerAbilities } from "@/server/caller-abilities";
import { hasDraftModel } from "@/server/draft-model";
import { requireReadySession } from "@/server/guard";

type AppLayoutProps = { children: ReactNode; params: Promise<{ locale: string }> };

/**
 * Protected area: needs a session with an active organization and a finished welcome flow
 * (ADR 0061), renders the app shell.
 */
export default async function AppLayout({ children, params }: AppLayoutProps) {
  const locale = resolveLocale({ value: (await params).locale });
  setRequestLocale(locale);
  const { session, organizationId, organizationSlug } = await requireReadySession({ locale });
  const [welcomeFirst, { payHref, trial }] = await Promise.all([
    mustWelcomeFirst(),
    loadBillingGate(),
  ]);
  // An open profile step or a pending setup the member can do comes first (ADR 0061).
  if (welcomeFirst) redirect({ href: welcomePath(), locale, org: organizationSlug });
  // After the trial, an unpaid organization sees only the payment page (ADR 0095 §5).
  if (payHref) redirect({ href: payHref, locale, org: organizationSlug });
  const { id, name, email } = session.user;
  // Only decide which sidebar links show (ADR 0036); `/admin/*` and `/admin` check again.
  // Needs you is read once, for the notification panel and the My work badge.
  const needsYou = loadNeedsYou();
  // Streamed to the top bar's ring and the user menu (spec: setup-checklist).
  const setupChecklist = loadSetupChecklist();
  const counts = loadLiveCounts({ needsYou }).catch(() => ({
    unread: 0,
    inboxOpen: null,
    myWorkDue: null,
  }));
  const [
    platformAdmin,
    abilities,
    preferences,
    helpPreferences,
    canDraftFromMessage,
    hasDiningRooms,
  ] = await Promise.all([
    isPlatformAdmin({ userId: id }),
    getCallerAbilities(),
    loadUserPreferences({ prefix: TABLE_COLUMNS_PREFIX }),
    loadUserPreferences({ prefix: HELP_DISMISSED_PREFIX }),
    hasDraftModel(),
    loadHasDiningRooms(),
  ]);
  return (
    <NextIntlClientProvider messages={pickSurfaceMessages({ locale, namespaces: APP_NAMESPACES })}>
      <TablePreferencesProvider preferences={preferences}>
        <HelpProvider dismissed={dismissedHints({ preferences: helpPreferences })}>
          <AppShell
            organizationId={organizationId}
            user={{ name, email }}
            counts={counts}
            needsYou={needsYou}
            setupChecklist={setupChecklist}
            trial={trial}
            access={{
              canConfigure: canOpenAdmin({ permissions: abilities.permissions }),
              canDraftFromMessage,
              hasDiningRooms,
              platformAdmin,
              permissions: abilities.permissions,
            }}
          >
            <AppPinnedBookings organizationId={organizationId}>{children}</AppPinnedBookings>
          </AppShell>
        </HelpProvider>
      </TablePreferencesProvider>
    </NextIntlClientProvider>
  );
}
