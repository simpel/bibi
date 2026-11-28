import type { Permission } from "@bibi/core";

/** Every section of the administration pages; texts in `adminArea.search.entries.<id>`. */
export type AdminSectionId =
  | "timeZone"
  | "domainJoin"
  | "archiveRetention"
  | "quoteValidity"
  | "brand"
  | "inboxAddress"
  | "archivedRecords"
  | "members"
  | "invitations"
  | "plan"
  | "seats"
  | "seatRequests"
  | "types"
  | "groups"
  | "lists"
  | "priceLists"
  | "orderStatuses"
  | "flowRules"
  | "statusGrid"
  | "itemStates"
  | "runSheets"
  | "responsibilities"
  | "diningRooms"
  | "bookingPage"
  | "paymentMethods"
  | "deposit"
  | "ledger"
  | "paymentProviders"
  | "apiKeys";

/**
 * Each section's anchor (the `id` its `AdminSection` renders) and the view permission it needs.
 * A new section adds itself here, to its page in `ADMIN_GROUPS` and its texts.
 */
export const ADMIN_SECTIONS: Record<AdminSectionId, { anchor: string; permission: Permission }> = {
  timeZone: { anchor: "time-zone", permission: "configuration:read" },
  domainJoin: { anchor: "domain-join", permission: "configuration:read" },
  archiveRetention: { anchor: "archive-retention", permission: "configuration:read" },
  quoteValidity: { anchor: "quote-validity", permission: "configuration:read" },
  brand: { anchor: "brand", permission: "configuration:read" },
  inboxAddress: { anchor: "inbox-address", permission: "configuration:read" },
  // The rows are gated per kind in core (ADR 0118).
  archivedRecords: { anchor: "archived", permission: "self:read" },
  members: { anchor: "members", permission: "member:read" },
  invitations: { anchor: "invitations", permission: "member:write" },
  plan: { anchor: "plan", permission: "billing:read" },
  seats: { anchor: "seats", permission: "billing:read" },
  seatRequests: { anchor: "seat-requests", permission: "billing:read" },
  types: { anchor: "types", permission: "configuration:read" },
  groups: { anchor: "groups", permission: "configuration:read" },
  lists: { anchor: "lists", permission: "configuration:read" },
  priceLists: { anchor: "price-lists", permission: "priceList:read" },
  orderStatuses: { anchor: "statuses", permission: "pipeline:read" },
  flowRules: { anchor: "flow-rules", permission: "pipeline:write" },
  statusGrid: { anchor: "status-grid", permission: "pipeline:read" },
  itemStates: { anchor: "item-states", permission: "pipeline:read" },
  runSheets: { anchor: "run-sheets", permission: "template:read" },
  responsibilities: { anchor: "responsibilities", permission: "responsibility:read" },
  diningRooms: { anchor: "dining-rooms", permission: "diningSetup:read" },
  bookingPage: { anchor: "booking-page", permission: "diningSetup:read" },
  paymentMethods: { anchor: "payment-methods", permission: "paymentAccount:read" },
  deposit: { anchor: "deposit", permission: "paymentAccount:read" },
  ledger: { anchor: "ledger", permission: "integration:read" },
  paymentProviders: { anchor: "payment-providers", permission: "integration:read" },
  apiKeys: { anchor: "api-keys", permission: "apiKey:read" },
};
