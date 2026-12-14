"use client";

import { useTranslations } from "next-intl";
import { usePathname } from "@/lib/navigation";
import { NavGroup } from "./nav-group";
import { NAV_GROUPS, type NavGroupId } from "./nav-items";
import { isNavItemVisible } from "./nav-visibility";
import type { ShellAccess } from "./shell-types";
import { activeHref } from "./sidebar-link";

export type SidebarNavProps = {
  groups: readonly NavGroupId[];
  access: ShellAccess;
  /** Show each group's heading, which makes it collapsible (Work, Catalog, Administration). */
  headings: boolean;
  /** Groups that start collapsed unless the current page is inside them. */
  closed?: readonly NavGroupId[];
};

/** Sidebar groups, filtered by what the member may see (ADR 0036, 0050). */
export function SidebarNav({ groups, access, headings, closed = [] }: SidebarNavProps) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const visible = groups
    .map((group) => ({
      group,
      items: NAV_GROUPS[group].filter((item) => isNavItemVisible({ item, access })),
    }))
    .filter(({ items }) => items.length > 0);
  const hrefs = visible.flatMap(({ items }) =>
    items.flatMap((item) => [item.href, ...(item.children ?? []).map((child) => child.href)]),
  );
  const current = activeHref({ pathname, hrefs });
  return visible.map(({ group, items }) => (
    <NavGroup
      key={group}
      items={items}
      current={current}
      defaultOpen={!closed.includes(group)}
      {...(headings ? { heading: t(`groups.${group}`) } : {})}
    />
  ));
}
