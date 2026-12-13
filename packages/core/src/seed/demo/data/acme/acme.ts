import type { DemoOrg } from "../../types";
import { acmeHours } from "../demo-hours";
import { acmeDishes, acmeDrinks, acmeMeals, acmeRooms } from "./catalog";
import { acmeClosedOrders } from "./closed-orders";
import { acmeLists, acmeResponsibilities, acmeRunSheets, acmeTypes } from "./config";
import { acmeCustomers, acmeTemplates } from "./customers";
import { acmeDining, acmeFloorPlans, canteenRoom } from "./dining";
import { acmeExtras } from "./extras";
import { acmeOpenOrders } from "./orders";
import { acmePipeline, acmeTasks } from "./pipeline";

/**
 * Acme Venues Inc (`docs/demo-seed.md`): an obviously fictional venue with all its data in
 * English, for product screenshots (start page, docs). Lindholmen's setup, leaner, through the
 * same seed functions; checked with the showcase set.
 */
export const acme: DemoOrg = {
  slug: "acme-demo",
  name: "Acme Venues Inc",
  timeZone: "Europe/Stockholm",
  checkScope: "showcase",
  users: [
    { name: "Alex Morgan", role: "admin" },
    { name: "Jordan Blake", role: "manager" },
    { name: "Priya Shah", role: "manager" },
    { name: "Sam Okafor", role: "manager" },
    { name: "Casey Lin", role: "member" },
  ],
  config: {
    ...acmeLists,
    types: acmeTypes,
    venue: {
      name: "Acme Venues",
      streetAddress: "1 Example Road",
      postalCode: "123 45",
      city: "Fictionville",
    },
    brand: {
      accentColor: "#b4421f",
      contactPhone: "+46 31 555 03 00",
      contactEmail: "hello@acme-demo.bibi.test",
    },
    venueHours: acmeHours,
    // Parts and options come after the items they contain.
    items: [...acmeRooms, canteenRoom, ...acmeDishes, ...acmeDrinks, ...acmeMeals, ...acmeExtras],
    floorPlans: acmeFloorPlans,
    dining: acmeDining,
    checks: { listSizes: { Allergens: 14 } },
  },
  responsibilities: acmeResponsibilities,
  runSheets: acmeRunSheets,
  customers: acmeCustomers,
  pipeline: acmePipeline,
  templates: acmeTemplates,
  // The past first, so the open orders' references follow.
  orders: [...acmeClosedOrders, ...acmeOpenOrders],
  tasks: acmeTasks,
  publishedRunSheets: [
    {
      ...{ order: "A13", runSheet: "Kitchen order" },
      revise: { list: "Diet", value: "Vegetarian", quantity: 5 },
    },
  ],
  finance: {
    orgNumber: "559900-0001",
    revenueAccounts: [
      { type: "Room", account: "3010" },
      { type: "Meal", account: "3051" },
      { type: "Dish", account: "3051" },
      { type: "Drink", account: "3052" },
    ],
  },
  providers: ["FORTNOX"],
  paymentSettings: {
    ...{ depositPercent: 30, depositMinimumMinor: 1_000_000 },
    routes: [
      { method: "CARD", provider: "STRIPE" },
      { method: "INVOICE", provider: "FORTNOX" },
    ],
  },
  texts: {
    comments: {
      order: "The team arrives on a tandem bicycle convoy; keep the bike rack free.",
      line: "Serve the curry first, the facilitator leaves at 12:45.",
      reply: "Bike rack reserved, and a pump is on standby.",
    },
    inbox: {
      request: {
        from: "Penny Sprocket <penny@wobbly-widgets.test>",
        subject: "Team lunch for 14 next Friday",
        text: "Hi! Could we book a room and lunch for 14 people next Friday, around noon? Two of us are vegan. Thanks, Penny",
      },
      reply: {
        from: "Harold Inchworth <harold@unusual-measures.test>",
        subject: "Re: your booking",
        text: "Thanks! We will be two more, and one guest is vegetarian.",
      },
      partner: {
        subject: "Team day for 30",
        text: "Partner request: a team day for 30 guests next month, a meeting room and lunch.",
      },
    },
  },
};
