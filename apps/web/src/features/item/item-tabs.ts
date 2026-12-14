import type { EntityTypeDto, Permission } from "@bibi/core";
import { canPermission } from "@/lib/can";
import type { CallerAbilities } from "@/server/caller-abilities";
import { hasCapability } from "./ui/has-capability";

/** The item page's tabs, in order; each is its own URL (`?tab=`), like the order page's. */
export const ITEM_TABS = ["details", "structure", "availability", "history"] as const;

export type ItemTab = (typeof ITEM_TABS)[number];

/**
 * The tabs the page had before they were grouped (at most five, design principles), and the tab
 * each now lives in: an old `?tab=` link still lands right.
 */
export const LEGACY_ITEM_TABS: Record<string, ItemTab> = {
  layouts: "structure",
  contents: "structure",
  resources: "structure",
  occupancy: "availability",
  hours: "availability",
  danger: "details",
};

type AvailableInput = { type: EntityTypeDto | undefined; abilities: CallerAbilities };

/**
 * The tabs this item has. Details (opened first) holds the item's fields and, last, its danger
 * area (needs `item:delete`, spec: danger-area). Structure holds the layouts (SETUPS), contents (BUNDLE
 * or CUSTOMISATIONS) and the resources every item has. Availability is for BOOKABLE items: opening
 * hours (bookings outside them warn) and the occupancy, which needs `order:read`. History needs
 * `audit:read`.
 */
export function availableItemTabs({ type, abilities }: AvailableInput): ItemTab[] {
  const allowed = ({ permission }: { permission: Permission }) =>
    canPermission({ permissions: abilities.permissions, permission });
  const shown: Record<ItemTab, boolean> = {
    details: true,
    structure: true,
    availability: hasCapability({ type, capability: "BOOKABLE" }),
    history: allowed({ permission: "audit:read" }),
  };
  return ITEM_TABS.filter((tab) => shown[tab]);
}

/** Which word the hours tab uses: a person keeps working hours, anything else opening hours. */
export type HoursKind = "PERSON" | "other";

export function hoursKind({ type }: { type: EntityTypeDto | undefined }): HoursKind {
  return type?.resourceKind === "PERSON" ? "PERSON" : "other";
}

export type PickItemTabInput = { value: string | undefined; available: readonly ItemTab[] };

/** The tab the URL names (or the one an old tab name moved into) when the item has it, else its first. */
export function pickItemTab({ value, available }: PickItemTabInput): ItemTab {
  const legacy = value === undefined ? undefined : LEGACY_ITEM_TABS[value];
  return (
    available.find((tab) => tab === value) ??
    available.find((tab) => tab === legacy) ??
    available[0] ??
    "details"
  );
}
