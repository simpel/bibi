import type { DemoConfig, DemoType } from "../../config-types";
import type { DemoResponsibility, DemoRunSheetDefinition } from "../../types";
import { bolagetStates } from "./states";

/**
 * Bolaget's lists and layout setup minutes (`docs/demo-seed.md`): every list is its own,
 * in Swedish, the allergens too (the import templates are English).
 */
export const bolagetLists: Pick<DemoConfig, "listTemplates" | "lists" | "layoutMinutes"> = {
  listTemplates: [],
  lists: [
    {
      name: "Allergener",
      values: [
        ...["Gluten", "Kräftdjur", "Ägg", "Fisk", "Jordnötter", "Soja", "Mjölk", "Nötter"],
        ...["Selleri", "Senap", "Sesamfrön", "Svaveldioxid och sulfiter", "Lupin", "Blötdjur"],
      ],
    },
    { name: "Kost", values: ["Vegetarisk", "Vegansk", "Halal", "Fläskfri"] },
    { name: "Allvarlighetsgrad", values: ["Intolerans", "Allergi", "Anafylaxi"] },
    { name: "Tillgänglighet", values: ["Rullstol", "Hörslinga", "Ledarhund"] },
    { name: "Utsikt", values: ["Sjön", "Ängen", "Komposten"] },
    { name: "Klädkod", values: ["Vardaglig", "Kavaj", "Mörk kostym", "Valfri hatt"] },
  ],
  layoutMinutes: {
    Biograf: 15,
    Klassrum: 30,
    "U-bord": 30,
    Styrelsebord: 20,
    Kabaré: 40,
    Bankett: 60,
    Mingel: 15,
  },
};

const SPACES = "Lokaler";
const FOOD = "Mat och dryck";
const EXTRAS = "Tillval";

/** The item type groups (ADR 0101) in Swedish. */
export const bolagetTypeGroups: readonly string[] = [SPACES, FOOD, EXTRAS];

/** Bolaget's types; dishes carry only their allergens, as at Acme. */
export const bolagetTypes: readonly DemoType[] = [
  {
    ...{ base: "ITEM", name: "Lokal", pluralName: "Lokaler", group: SPACES },
    ...{ states: bolagetStates.bookable, capabilities: ["BOOKABLE", "SETUPS", "PRICED"] },
    ...{ setupMinutes: 15, teardownMinutes: 15 },
    fields: [
      { name: "Våning", kind: "NUMBER" },
      { name: "Yta m²", kind: "NUMBER" },
      { name: "Dagsljus", kind: "BOOLEAN" },
      { name: "Utsikt", kind: "CHOICE", list: "Utsikt" },
    ],
  },
  {
    ...{ base: "ITEM", name: "Rätt", pluralName: "Rätter", group: FOOD },
    states: bolagetStates.food,
    fields: [{ name: "Allergener", kind: "MULTI_CHOICE", list: "Allergener" }],
  },
  {
    ...{ base: "ITEM", name: "Dryck", pluralName: "Drycker", group: FOOD },
    ...{ states: bolagetStates.food, capabilities: ["PRICED"] },
    fields: [
      { name: "Allergener", kind: "MULTI_CHOICE", list: "Allergener" },
      { name: "Alkohol", kind: "BOOLEAN" },
    ],
  },
  {
    ...{ base: "ITEM", name: "Måltid", pluralName: "Måltider", group: FOOD },
    ...{ states: bolagetStates.food, capabilities: ["PRICED", "BUNDLE", "CUSTOMISATIONS"] },
    ...{ setupMinutes: 30, teardownMinutes: 15 },
    fields: [
      { name: "Serveringsform", kind: "CHOICE", options: ["Buffé", "Serverat", "Plockmat"] },
    ],
  },
  {
    ...{ base: "ITEM", name: "Utrustning", pluralName: "Utrustning", group: EXTRAS },
    ...{ states: bolagetStates.bookable, capabilities: ["BOOKABLE", "PRICED"] },
    fields: [{ name: "Inventarienummer", kind: "TEXT" }],
  },
  {
    ...{ base: "ITEM", name: "Aktivitet", pluralName: "Aktiviteter", group: EXTRAS },
    ...{ states: bolagetStates.other, capabilities: ["BOOKABLE", "PRICED"] },
  },
  {
    ...{ base: "ITEM", name: "Paket", pluralName: "Paket", group: EXTRAS },
    states: [{ name: "Aktiv", color: "#16a34a" }],
    capabilities: ["PRICED", "BUNDLE", "CUSTOMISATIONS"],
  },
  { base: "LINE", name: "Rad", pluralName: "Rader" },
  {
    ...{ base: "REQUIREMENT", name: "Behov", pluralName: "Behov" },
    fields: [{ name: "Allvarlighetsgrad", kind: "CHOICE", list: "Allvarlighetsgrad" }],
  },
  {
    ...{ base: "CUSTOMER", name: "Företag", pluralName: "Företag" },
    fields: [{ name: "Storkund", kind: "BOOLEAN" }],
  },
  { base: "CUSTOMER", name: "Offentlig sektor", pluralName: "Offentlig sektor" },
  { base: "CUSTOMER", name: "Förening", pluralName: "Föreningar" },
  {
    ...{ base: "CONTACT", name: "Kontaktperson", pluralName: "Kontaktpersoner" },
    fields: [
      { name: "Roll", kind: "CHOICE", options: ["Beställare", "Fakturamottagare", "Arrangör"] },
    ],
  },
  {
    ...{ base: "ORDER", name: "Möte", pluralName: "Möten" },
    fields: [{ name: "Syfte", kind: "TEXT" }],
  },
  {
    ...{ base: "ORDER", name: "Fest", pluralName: "Fester" },
    fields: [{ name: "Klädkod", kind: "CHOICE", list: "Klädkod" }],
  },
  { base: "TASK", name: "Visning", pluralName: "Visningar" },
  { base: "TASK", name: "Slutantal", pluralName: "Slutantal" },
  { base: "TASK", name: "Att göra", pluralName: "Att göra" },
];

/** Bolaget's responsibilities: item types by name, people by user name. */
export const bolagetResponsibilities: readonly DemoResponsibility[] = [
  { name: "Försäljning", types: ["Paket"], assignee: "Oskar Berg", followers: ["Astrid Lund"] },
  {
    name: "Koordinator",
    types: ["Lokal", "Utrustning", "Aktivitet"],
    assignee: "Maja Ek",
    followers: ["Elsa Dahl"],
  },
  { name: "Kökschef", types: ["Rätt", "Dryck", "Måltid"], assignee: "Nils Holm" },
];

/** Bolaget's run sheets: the kitchen order and the setup order. */
export const bolagetRunSheets: readonly DemoRunSheetDefinition[] = [
  {
    name: "Köksorder",
    types: ["Rätt", "Dryck", "Måltid"],
    lists: ["Allergener", "Kost"],
    responsibility: "Kökschef",
  },
  {
    name: "Uppställningsorder",
    types: ["Lokal", "Utrustning"],
    lists: ["Tillgänglighet"],
    responsibility: "Koordinator",
  },
];
