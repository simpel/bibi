import type { ItemStateTemplateState } from "../../../../templates/item-states/item-state-templates";
import type { OrderStatusTemplate } from "../../../../templates/order-statuses/order-status-template";

const released: ItemStateTemplateState = {
  name: "Släppt",
  color: "#94a3b8",
  flags: { released: true },
  expiry: true,
};

/**
 * Locaura AB's item states (ADR 0044), the guided setup's three templates written in
 * Swedish, initial state first; same colours, holds and flags.
 */
export const locauraAbStates = {
  bookable: [
    { name: "Preliminär", color: "#f59e0b", holdIfBookable: "SOFT", flags: { expires: true } },
    { name: "Bokad", color: "#16a34a", holdIfBookable: "HARD", flags: { inRunSheets: true } },
    released,
  ],
  food: [
    { name: "Uppskattad", color: "#f59e0b" },
    { name: "Beställd", color: "#2563eb" },
    { name: "Låst", color: "#16a34a", flags: { inRunSheets: true } },
    released,
  ],
  other: [
    { name: "Planerad", color: "#f59e0b", holdIfBookable: "SOFT" },
    { name: "Bekräftad", color: "#16a34a", holdIfBookable: "HARD", flags: { inRunSheets: true } },
    released,
  ],
} as const satisfies Record<string, readonly ItemStateTemplateState[]>;

/** The "Conference estate" statuses (ADR 0043) in Swedish, with the same flags and gates. */
export const locauraAbStatuses: OrderStatusTemplate = {
  key: "locaura-ab",
  name: "Konferensgård",
  statuses: [
    { name: "Ny", color: "#f59e0b", entry: true, tasks: true },
    { name: "Visning", color: "#d97706", tasks: true },
    { name: "Offert skickad", color: "#7c3aed", event: "QUOTE_SENT" },
    { name: "Bekräftad", color: "#16a34a", event: "QUOTE_ACCEPTED", gatesIn: ["ASSIGNEE"] },
    { name: "Slutantal låst", color: "#0d9488", gatesIn: ["ASSIGNEE", "ACCEPTED_QUOTE"] },
    {
      ...{ name: "Genomförd", color: "#2563eb", closes: true, invoiceable: true },
      gatesIn: ["ASSIGNEE"],
    },
    { name: "Förlorad", color: "#6b7280", closes: true, gatesIn: ["REASON"] },
    { name: "Avbokad", color: "#9ca3af", closes: true, gatesIn: ["REASON"] },
  ],
};
