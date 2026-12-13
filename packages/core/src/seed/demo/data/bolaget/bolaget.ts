import type { DemoOrg } from "../../types";
import { bolagetHours } from "../demo-hours";
import { bolagetDishes, bolagetDrinks, bolagetMeals, bolagetRooms } from "./catalog";
import { bolagetClosedOrders } from "./closed-orders";
import {
  bolagetLists,
  bolagetResponsibilities,
  bolagetRunSheets,
  bolagetTypeGroups,
  bolagetTypes,
} from "./config";
import { bolagetCustomers, bolagetTemplates } from "./customers";
import { bolagetDining, bolagetFloorPlans, stalletRoom } from "./dining";
import { bolagetExtras } from "./extras";
import { bolagetOpenOrders } from "./orders";
import { bolagetPipeline, bolagetTasks } from "./pipeline";

/** The starter furniture library in Swedish (ADR 0099), by template name. */
const FURNITURE: Readonly<Record<string, string>> = {
  "Round table Ø180": "Runt bord Ø180",
  "Round table Ø150": "Runt bord Ø150",
  "Table 180 × 80": "Bord 180 × 80",
  "Table 120 × 60": "Bord 120 × 60",
  "Row of chairs": "Stolsrad",
  "High table Ø70": "Ståbord Ø70",
  Stage: "Scen",
  Buffet: "Buffébord",
  "Dance floor": "Dansgolv",
  Door: "Dörr",
  Window: "Fönster",
  Pillar: "Pelare",
  Screen: "Duk",
};

/**
 * Bolaget AB (`docs/demo-seed.md`): Acme's twin with all its data in Swedish, for product
 * screenshots in Swedish. Same setup and seed functions; checked with the showcase set.
 */
export const bolaget: DemoOrg = {
  slug: "bolaget-demo",
  name: "Bolaget AB",
  timeZone: "Europe/Stockholm",
  checkScope: "showcase",
  users: [
    { name: "Astrid Lund", role: "admin" },
    { name: "Oskar Berg", role: "manager" },
    { name: "Maja Ek", role: "manager" },
    { name: "Nils Holm", role: "manager" },
    { name: "Elsa Dahl", role: "member" },
  ],
  config: {
    ...bolagetLists,
    types: bolagetTypes,
    typeGroups: bolagetTypeGroups,
    venue: {
      name: "Bolaget",
      streetAddress: "Påhittevägen 1",
      postalCode: "123 45",
      city: "Låtsasby",
    },
    brand: {
      accentColor: "#2f6b3a",
      contactPhone: "+46 31 555 04 00",
      contactEmail: "hej@bolaget-demo.bibi.test",
    },
    venueHours: bolagetHours,
    // Parts and options come after the items they contain.
    items: [
      ...bolagetRooms,
      stalletRoom,
      ...bolagetDishes,
      ...bolagetDrinks,
      ...bolagetMeals,
      ...bolagetExtras,
    ],
    furnitureNames: FURNITURE,
    floorPlans: bolagetFloorPlans,
    dining: bolagetDining,
    checks: { listSizes: { Allergener: 14 }, absentLists: ["Allergens"] },
  },
  responsibilities: bolagetResponsibilities,
  runSheets: bolagetRunSheets,
  customers: bolagetCustomers,
  pipeline: bolagetPipeline,
  templates: bolagetTemplates,
  // The past first, so the open orders' references follow.
  orders: [...bolagetClosedOrders, ...bolagetOpenOrders],
  tasks: bolagetTasks,
  publishedRunSheets: [
    {
      ...{ order: "F13", runSheet: "Köksorder" },
      revise: { list: "Kost", value: "Vegetarisk", quantity: 5 },
    },
  ],
  finance: {
    orgNumber: "559900-0002",
    revenueAccounts: [
      { type: "Lokal", account: "3010" },
      { type: "Måltid", account: "3051" },
      { type: "Rätt", account: "3051" },
      { type: "Dryck", account: "3052" },
    ],
  },
  providers: ["SWISH", "FORTNOX"],
  paymentSettings: {
    ...{ depositPercent: 30, depositMinimumMinor: 1_000_000 },
    routes: [
      { method: "CARD", provider: "STRIPE" },
      { method: "SWISH", provider: "SWISH" },
      { method: "INVOICE", provider: "FORTNOX" },
    ],
  },
  texts: {
    comments: {
      order: "Gruppen kommer i en karavan av tandemcyklar; håll cykelstället fritt.",
      line: "Servera kikärtsgrytan först, kursledaren går 12.45.",
      reply: "Cykelstället är reserverat och en pump står redo.",
    },
    inbox: {
      request: {
        from: "Karin Hammarström <karin@pahittat-bygg.test>",
        subject: "Lunch för 14 nästa fredag",
        text: "Hej! Kan vi boka ett rum och lunch för 14 personer nästa fredag, runt tolv? Två av oss är veganer. Hälsningar Karin",
      },
      reply: {
        from: "Bengt Paragrafsson <bengt@exempelkommunen.test>",
        subject: "Sv: er bokning",
        text: "Tack! Vi blir två till, och en gäst är vegetarian.",
      },
      partner: {
        subject: "Teamdag för 30",
        text: "Förfrågan från partner: en teamdag för 30 gäster nästa månad, ett mötesrum och lunch.",
      },
    },
  },
};
