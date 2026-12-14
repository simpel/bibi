"use client";

import { BottomNav, BottomNavItem, useSidebar } from "@bibi/ui";
import { MenuIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { useNotificationLive } from "@/features/notification/ui/notification-live-context";
import { Link, usePathname } from "@/lib/navigation";
import { NAV_GROUPS, type NavItem, type NavLabelKey } from "./nav-items";
import { isNavItemVisible } from "./nav-visibility";
import type { ShellAccess } from "./shell-types";
import { activeHref } from "./sidebar-link";

/** The four destinations a phone keeps at the thumb (design system: App frame); More holds the rest. */
const TABS: readonly NavLabelKey[] = ["myWork", "calendar", "orders", "assistant"];

const ALL_ITEMS = Object.values(NAV_GROUPS).flat();

/** Above this the badge shows "99+". */
const MAX = 99;

function DueBadge() {
  const t = useTranslations("nav");
  const { myWorkDue } = useNotificationLive();
  if (!myWorkDue) return null;
  return (
    <span className="flex min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-label text-destructive-foreground tabular-nums">
      <span aria-hidden>{myWorkDue > MAX ? `${MAX}+` : myWorkDue}</span>
      <span className="sr-only">{t("myWorkDue", { count: myWorkDue })}</span>
    </span>
  );
}

export type BottomTabsProps = { access: ShellAccess };

/**
 * The phone tab bar (below 768px): My work, Calendar, Orders and Assistant when the member may
 * see them, and More, which opens the whole sidebar as a bottom sheet. More is lit on any page
 * that is not one of the tabs; the sheet closes when the page changes.
 */
export function BottomTabs({ access }: BottomTabsProps) {
  const t = useTranslations("nav");
  const shell = useTranslations("shell");
  const pathname = usePathname();
  const { openMobile, setOpenMobile } = useSidebar();
  useEffect(() => {
    if (pathname) setOpenMobile(false);
  }, [pathname, setOpenMobile]);
  const visible = ALL_ITEMS.filter((item) => isNavItemVisible({ item, access }));
  const current = activeHref({
    pathname,
    hrefs: visible.flatMap((item) => [item.href, ...(item.children ?? []).map((c) => c.href)]),
  });
  const tabs = TABS.map((key) => visible.find((item) => item.labelKey === key)).filter(
    (item): item is NavItem => Boolean(item),
  );
  const onTab = tabs.some((item) => item.href === current);
  return (
    <BottomNav aria-label={shell("mainNavigation")}>
      {tabs.map(({ href, labelKey, icon: Icon, badge }) => (
        <BottomNavItem
          key={href}
          asChild
          active={href === current && !openMobile}
          icon={<Icon aria-hidden />}
          label={t(labelKey)}
          badge={badge === "myWork" ? <DueBadge /> : undefined}
        >
          <Link href={href} />
        </BottomNavItem>
      ))}
      <BottomNavItem
        active={openMobile || !onTab}
        icon={<MenuIcon aria-hidden />}
        label={t("more")}
        aria-haspopup="dialog"
        aria-expanded={openMobile}
        onClick={() => setOpenMobile(!openMobile)}
      />
    </BottomNav>
  );
}
