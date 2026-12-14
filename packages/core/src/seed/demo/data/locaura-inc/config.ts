import type { DemoConfig, DemoType } from "../../config-types";
import type { DemoResponsibility, DemoRunSheetDefinition } from "../../types";

/** Locaura Inc's lists and layout setup minutes (`docs/demo-seed.md`, Locaura Inc). */
export const locauraIncLists: Pick<DemoConfig, "listTemplates" | "lists" | "layoutMinutes"> = {
  listTemplates: ["eu-14-allergens"],
  lists: [
    { name: "Diet", values: ["Vegetarian", "Vegan", "Halal", "Kosher"] },
    { name: "Severity", values: ["Intolerance", "Allergy", "Anaphylaxis"] },
    { name: "Accessibility", values: ["Wheelchair", "Hearing loop", "Step-free route"] },
    { name: "View", values: ["Sea", "Garden", "The car park"] },
    { name: "Dress code", values: ["Casual", "Smart casual", "Black tie", "Fancy hats"] },
  ],
  layoutMinutes: {
    Theatre: 15,
    Classroom: 30,
    "U-shape": 30,
    Boardroom: 20,
    Cabaret: 40,
    Banquet: 60,
    Reception: 15,
  },
};

/**
 * Locaura Inc's types. Dishes carry only what they contain (allergens): a counted diet never collides
 * with a dish, so the kitchen order publishes cleanly.
 */
export const locauraIncTypes: readonly DemoType[] = [
  {
    ...{ base: "ITEM", name: "Room", pluralName: "Rooms", states: "bookable", group: "Spaces" },
    capabilities: ["BOOKABLE", "SETUPS", "PRICED"],
    ...{ setupMinutes: 15, teardownMinutes: 15 },
    fields: [
      { name: "Floor", kind: "NUMBER" },
      { name: "Area m²", kind: "NUMBER" },
      { name: "Natural light", kind: "BOOLEAN" },
      { name: "View", kind: "CHOICE", list: "View" },
    ],
  },
  {
    ...{ base: "ITEM", name: "Dish", pluralName: "Dishes", states: "food", group: "Food & drink" },
    fields: [{ name: "Allergens", kind: "MULTI_CHOICE", list: "Allergens" }],
  },
  {
    ...{ base: "ITEM", name: "Drink", pluralName: "Drinks", states: "food", group: "Food & drink" },
    capabilities: ["PRICED"],
    fields: [
      { name: "Allergens", kind: "MULTI_CHOICE", list: "Allergens" },
      { name: "Alcoholic", kind: "BOOLEAN" },
    ],
  },
  {
    ...{ base: "ITEM", name: "Meal", pluralName: "Meals", states: "food", group: "Food & drink" },
    capabilities: ["PRICED", "BUNDLE", "CUSTOMISATIONS"],
    ...{ setupMinutes: 30, teardownMinutes: 15 },
    fields: [
      { name: "Service style", kind: "CHOICE", options: ["Buffet", "Plated", "Finger food"] },
    ],
  },
  {
    ...{ base: "ITEM", name: "Equipment", pluralName: "Equipment", states: "bookable" },
    ...{ group: "Extras", capabilities: ["BOOKABLE", "PRICED"] },
    fields: [{ name: "Asset tag", kind: "TEXT" }],
  },
  {
    ...{ base: "ITEM", name: "Activity", pluralName: "Activities", states: "other" },
    ...{ group: "Extras", capabilities: ["BOOKABLE", "PRICED"] },
  },
  {
    ...{ base: "ITEM", name: "Package", pluralName: "Packages", group: "Extras" },
    capabilities: ["PRICED", "BUNDLE", "CUSTOMISATIONS"],
  },
  { base: "LINE", name: "Line", pluralName: "Lines" },
  {
    ...{ base: "REQUIREMENT", name: "Need", pluralName: "Needs" },
    fields: [{ name: "Severity", kind: "CHOICE", list: "Severity" }],
  },
  {
    ...{ base: "CUSTOMER", name: "Company", pluralName: "Companies" },
    fields: [{ name: "Key account", kind: "BOOLEAN" }],
  },
  { base: "CUSTOMER", name: "Public body", pluralName: "Public bodies" },
  { base: "CUSTOMER", name: "Club", pluralName: "Clubs" },
  {
    ...{ base: "CONTACT", name: "Contact person", pluralName: "Contact people" },
    fields: [
      { name: "Role", kind: "CHOICE", options: ["Booker", "Invoice recipient", "Organizer"] },
    ],
  },
  {
    ...{ base: "ORDER", name: "Meeting", pluralName: "Meetings" },
    fields: [{ name: "Purpose", kind: "TEXT" }],
  },
  {
    ...{ base: "ORDER", name: "Party", pluralName: "Parties" },
    fields: [{ name: "Dress code", kind: "CHOICE", list: "Dress code" }],
  },
  { base: "TASK", name: "Site visit", pluralName: "Site visits" },
  { base: "TASK", name: "Final headcount due", pluralName: "Final headcounts due" },
  { base: "TASK", name: "To-do", pluralName: "To-dos" },
];

/** Locaura Inc's responsibilities: item types by name, people by user name. */
export const locauraIncResponsibilities: readonly DemoResponsibility[] = [
  { name: "Sales", types: ["Package"], assignee: "Jordan Blake", followers: ["Alex Morgan"] },
  {
    name: "Coordinator",
    types: ["Room", "Equipment", "Activity"],
    assignee: "Priya Shah",
    followers: ["Casey Lin"],
  },
  { name: "Head chef", types: ["Dish", "Drink", "Meal"], assignee: "Sam Okafor" },
];

/** Locaura Inc's run sheets: the kitchen order counts allergens and diets, the setup order access. */
export const locauraIncRunSheets: readonly DemoRunSheetDefinition[] = [
  {
    name: "Kitchen order",
    types: ["Dish", "Drink", "Meal"],
    lists: ["Allergens", "Diet"],
    responsibility: "Head chef",
  },
  {
    name: "Setup order",
    types: ["Room", "Equipment"],
    lists: ["Accessibility"],
    responsibility: "Coordinator",
  },
];
