import type { Permission } from "@bibi/core";
import { canPermission } from "@/lib/can";
import type { CallerAbilities } from "@/server/caller-abilities";

/** The order page's tabs, in order; each is its own URL (`?tab=`), so the URL is the state. */
export const ORDER_TABS = ["program", "money", "work", "conversation", "details"] as const;

export type OrderTab = (typeof ORDER_TABS)[number];

/**
 * The tabs the page had before they were grouped (at most five, design principles), and the tab
 * each now lives in: an old `?tab=` link (a mail, the assistant, a bookmark) still lands right.
 */
export const LEGACY_ORDER_TABS: Record<string, OrderTab> = {
  customer: "details",
  tasks: "work",
  "run-sheets": "work",
  comments: "conversation",
  messages: "conversation",
  activity: "conversation",
  danger: "details",
};

/** The tab the order page's comments live in: a `#comments` link opens it. */
export const COMMENTS_TAB: OrderTab = "conversation";

type AvailableInput = { abilities: CallerAbilities };

/**
 * The tabs the caller can see: a tab whose every section belongs to a feature they may not read is
 * left out (ADR 0050). Money, Conversation and Details always show: the estimate history, the
 * reply address, the status history and the order's own fields are the order's own. Work needs
 * tasks or run sheets, and its sections follow their own `read`.
 */
export function availableOrderTabs({ abilities }: AvailableInput): OrderTab[] {
  // `canPermission`, not the server's `can`: a client component reads this file's constants.
  const allowed = ({ permission }: { permission: Permission }) =>
    canPermission({ permissions: abilities.permissions, permission });
  const shown: Record<OrderTab, boolean> = {
    program: allowed({ permission: "program:read" }),
    // Run sheets and the tasks linked to the order (ADR 0117).
    work: allowed({ permission: "runSheet:read" }) || allowed({ permission: "task:read" }),
    // The estimate history is the order's own, so Money always has something to show.
    money: true,
    // Comments, the order's own reply address and its status history.
    conversation: true,
    // The customer, the order's own type, fields and note, who works it, and the danger area last.
    details: true,
  };
  return ORDER_TABS.filter((tab) => shown[tab]);
}

export type PickOrderTabInput = { value: string | undefined; available: readonly OrderTab[] };

/** The tab the URL names (or the one an old tab name moved into) when the caller can see it, else the first they can. */
export function pickOrderTab({ value, available }: PickOrderTabInput): OrderTab {
  const named = available.find((tab) => tab === value);
  const legacy = value === undefined ? undefined : LEGACY_ORDER_TABS[value];
  const moved = available.find((tab) => tab === legacy);
  return named ?? moved ?? available[0] ?? "conversation";
}
