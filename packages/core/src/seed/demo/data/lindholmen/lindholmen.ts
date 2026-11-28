import { densityOrders } from "../../density-orders";
import type { DemoOrg } from "../../types";
import { usedAssetDays } from "../../used-asset-days";
import { lindholmenHours } from "../demo-hours";
import { lindholmenActivities } from "./activities";
import { lindholmenAlternativeOrders } from "./alternative-orders";
import { lindholmenBundleOrders } from "./bundle-orders";
import { conferenceDayBundle, lindholmenBundles } from "./bundles";
import { lindholmenClosedOrders } from "./closed-orders";
import { lindholmenLists } from "./config";
import { lindholmenCustomers } from "./customers";
import { lindholmenDensity } from "./density";
import {
  kajenFloorPlan,
  kajenRoom,
  lindholmenDining,
  terrassenFloorPlan,
  terrassenRoom,
} from "./dining";
import { lindholmenDishes } from "./dishes";
import { lindholmenDrinks } from "./drinks";
import { lindholmenFloorPlans } from "./floor-plans";
import { lindholmenMeals } from "./meals";
import { lindholmenOrders } from "./orders";
import { lindholmenPipeline } from "./pipeline";
import { lindholmenResponsibilities } from "./responsibilities";
import { lindholmenRooms } from "./rooms";
import { lindholmenRunSheets } from "./run-sheets";
import { lindholmenStaff, lindholmenStaffTypes } from "./staff";
import { lindholmenTasks, lindholmenTaskTypes } from "./tasks";
import { lindholmenTemplates } from "./templates";
import { lindholmenTypes } from "./types";
import { lindholmenYearOrders } from "./year-orders";

const fixtures = [
  ...lindholmenOrders,
  ...lindholmenAlternativeOrders,
  ...lindholmenBundleOrders,
  // Last, so the fixtures (L1–L15, F2, F3, F6) keep their reference numbers.
  ...lindholmenClosedOrders,
  ...lindholmenYearOrders,
];
// Parts come after the items they contain.
const items = [
  ...lindholmenRooms,
  kajenRoom,
  terrassenRoom,
  ...lindholmenDishes,
  ...lindholmenDrinks,
  ...lindholmenMeals,
  ...lindholmenActivities,
  ...lindholmenBundles,
  conferenceDayBundle,
];
const reserved = usedAssetDays({ orders: fixtures, templates: lindholmenTemplates, items });

/**
 * Lindholmen Experience Center (`docs/demo-seed.md`): fixed roles (ADR 0034). Johan configures,
 * the caretaker only reads; what each person answers for comes with responsibilities.
 */
export const lindholmen: DemoOrg = {
  slug: "lindholmen-demo",
  name: "Lindholmen Experience Center",
  timeZone: "Europe/Stockholm",
  // ADR 0094: Anna has read her oldest notifications; the newest wait under the bell.
  notificationReads: [{ user: "Anna Berg", read: 4 }],
  users: [
    { name: "Anna Berg", role: "admin" },
    // Reads dates as 2026-08-27, a 12 hour clock (ADR 0046) and amounts as SEK 1,234.50 (#482).
    {
      name: "Erik Lund",
      role: "manager",
      displayFormats: {
        ...{ dateFormat: "YYYY_MM_DD", clockFormat: "H12" },
        ...{ numberFormat: "COMMA_DOT", moneyFormat: "CODE_COMMA" },
      },
    },
    { name: "Sara Nilsson", role: "manager" },
    { name: "Johan Ek", role: "admin" },
    // Handles bookings but not money (ADR 0050).
    {
      name: "Maria Holm",
      role: "manager",
      overrides: [{ feature: "payment", action: "read", effect: "deny" }],
    },
    { name: "Ali Karimi", role: "manager" },
    // Reads everything and also keeps the catalogue up to date.
    {
      name: "Peter Sjoberg",
      role: "member",
      overrides: [{ feature: "item", action: "write", effect: "allow" }],
    },
    { name: "Lena Strand", role: "manager" },
  ],
  config: {
    ...lindholmenLists,
    types: [...lindholmenTypes, ...lindholmenStaffTypes, ...lindholmenTaskTypes],
    venue: {
      name: "Lindholmen Experience Center",
      streetAddress: "Lindholmspiren 1",
      postalCode: "417 56",
      city: "Göteborg",
    },
    brand: {
      accentColor: "#0b5c7a",
      contactPhone: "+46 31 555 01 00",
      contactEmail: "hej@lindholmen-demo.bibi.test",
      quoteValidityDays: 10,
    },
    venueHours: lindholmenHours,
    items,
    floorPlans: [...lindholmenFloorPlans, kajenFloorPlan, terrassenFloorPlan],
    dining: lindholmenDining,
    checks: { listSizes: { Allergens: 14 } },
  },
  responsibilities: lindholmenResponsibilities,
  runSheets: lindholmenRunSheets,
  staff: lindholmenStaff,
  customers: lindholmenCustomers,
  pipeline: lindholmenPipeline,
  templates: lindholmenTemplates,
  orders: [...fixtures, ...densityOrders({ density: lindholmenDensity, reserved })],
  tasks: lindholmenTasks,
  density: lindholmenDensity,
  finance: {
    orgNumber: "556677-8899",
    revenueAccounts: [
      { type: "Conference room", account: "3010" },
      { type: "Meal", account: "3051" },
      { type: "Dish", account: "3051" },
      { type: "Drink", account: "3052" },
    ],
  },
  // ADR 0090, 0100, 0106: a 30 % deposit, orders under 10 000 kr paid in full; card on Stripe,
  // Swish on the venue's own Swish number, every invoice and prepayment invoice in Fortnox.
  providers: ["SWISH", "FORTNOX"],
  paymentSettings: {
    depositPercent: 30,
    depositMinimumMinor: 1_000_000,
    routes: [
      { method: "CARD", provider: "STRIPE" },
      { method: "SWISH", provider: "SWISH" },
      { method: "INVOICE", provider: "FORTNOX" },
    ],
  },
};
