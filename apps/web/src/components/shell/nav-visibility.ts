import { canPermission } from "@/lib/can";
import type { NavAudience, NavItem } from "./nav-items";
import type { ShellAccess } from "./shell-types";

const VISIBLE: Record<NavAudience, (access: ShellAccess) => boolean> = {
  everyone: () => true,
  configure: (access) => access.canConfigure,
};

export type IsNavItemVisibleInput = { item: NavItem; access: ShellAccess };

/** Whether a navigation entry shows for the member (ADR 0036, 0050); pages check again. */
export function isNavItemVisible({ item, access }: IsNavItemVisibleInput): boolean {
  if (!VISIBLE[item.audience](access)) return false;
  if (item.requires === "diningRoom" && !access.hasDiningRooms) return false;
  return (
    !item.permission ||
    canPermission({ permissions: access.permissions, permission: item.permission })
  );
}
