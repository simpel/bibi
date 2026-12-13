import type { DemoOrder } from "../../order-types";

const lunch = { quote: "Arbetslunch" };
const day = ({ item, name }: { item: string; name: string }) => ({
  item,
  name,
  from: "09:00",
  to: "16:00",
});

/**
 * Locaura AB's past and closed orders: F1 invoiced and paid, F2 invoiced and overdue, three won (an
 * accepted quote, then Completed) and two lost, so Financials and the dashboard have history.
 */
export const locauraAbClosedOrders: readonly DemoOrder[] = [
  {
    title: "Påhittat Bygg kickoff",
    ...{ ref: "F1", customer: "Påhittat Bygg AB", type: "Möte", day: -21, from: "08:30" },
    ...{ to: "17:00", status: "Genomförd", headcount: 40, assignee: "Maja Ek" },
    ...{ followers: ["Oskar Berg"], fields: { Syfte: "Kickoff" } },
    lines: [
      { item: "Ladan", name: "Kickoff", from: "09:00", to: "17:00" },
      { item: "Arbetslunch", name: "Lunch", from: "12:00", to: "13:00" },
    ],
    money: { invoice: { paid: true, dueDay: 30 } },
  },
  {
    title: "Bullbaket sommarfest",
    ...{ ref: "F2", customer: "Bullbaket i Låtsasby AB", type: "Fest", day: -10, from: "17:00" },
    ...{ to: "23:00", status: "Genomförd", headcount: 60, assignee: "Maja Ek" },
    ...{ followers: ["Astrid Lund"], fields: { Klädkod: "Kavaj" } },
    lines: [{ item: "Trerättersmiddag", name: "Middag", from: "19:00", to: "22:00" }],
    money: { invoice: { paid: false, dueDay: -5 } },
  },
  {
    title: "Gem & Gem strategidag",
    ...{ ...lunch, won: true, ref: "W1", customer: "Gem & Gem HB", type: "Möte" },
    ...{ day: -40, from: "09:00", to: "16:00", status: "Genomförd", headcount: 30 },
    ...{ assignee: "Maja Ek", followers: ["Oskar Berg"], fields: { Syfte: "Strategi" } },
    lines: [day({ item: "Höskullen", name: "Strategidag" })],
  },
  {
    title: "Exempelkommunen utbildningsdag",
    ...{ ...lunch, won: true, ref: "W2", customer: "Exempelkommunen" },
    ...{ type: "Möte", day: -75, from: "09:00", to: "16:00", status: "Genomförd" },
    ...{ headcount: 45, assignee: "Oskar Berg", fields: { Syfte: "Utbildningsdag" } },
    lines: [day({ item: "Ladan", name: "Utbildningsdag" })],
  },
  {
    title: "Kaffekoppen hackathon",
    ...{ ...lunch, won: true, ref: "W3", customer: "Kaffekoppen Konsult AB", type: "Möte" },
    ...{ day: -110, from: "09:00", to: "16:00", status: "Genomförd", headcount: 20 },
    ...{ assignee: "Oskar Berg", estimatesKr: [40_000], fields: { Syfte: "Hackathon" } },
    lines: [day({ item: "Vedboden", name: "Hackathon" })],
  },
  {
    title: "Kaffekoppen lansering",
    ...{ ref: "X1", customer: "Kaffekoppen Konsult AB", type: "Fest", day: -55, from: "18:00" },
    ...{ to: "23:00", status: "Förlorad", reason: "Valde ett slott", headcount: 90 },
    ...{ assignee: "Oskar Berg", estimatesKr: [110_000, 95_000] },
  },
  {
    title: "Glada Gäddan årsmöte",
    ...{ ref: "X2", customer: "Föreningen Glada Gäddan", type: "Möte", day: -30 },
    ...{ from: "18:00", to: "21:00", status: "Avbokad", headcount: 25 },
    ...{ reason: "Medlemmarna kunde inte enas om ett datum", assignee: "Maja Ek" },
    ...{ estimatesKr: [18_000], fields: { Syfte: "Årsmöte" } },
  },
];
