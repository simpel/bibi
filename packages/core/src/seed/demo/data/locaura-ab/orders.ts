import type { DemoOrder } from "../../order-types";

const bygg = "Påhittat Bygg AB";
const kaffe = "Kaffekoppen Konsult AB";
const bullbaket = "Bullbaket i Låtsasby AB";
const lunch = { quote: "Arbetslunch" };

/**
 * Locaura AB's open orders across the pipeline: two leads that prebook a room (New), one at the site
 * visit, two quotes out, five Confirmed (two from predefined orders) and F13, whose final count
 * is locked: its Köksorder is published to the Kökschef and then revised by one more
 * vegetarian, so it shows two versions and a ★ change.
 */
export const locauraAbOpenOrders: readonly DemoOrder[] = [
  {
    title: "Exempelkommunen planeringsdagar",
    ...{ ...lunch, ref: "F3", customer: "Exempelkommunen", type: "Möte" },
    ...{ day: 3, from: "08:30", to: "17:00", status: "Bekräftad", headcount: 60 },
    ...{ assignee: "Maja Ek", followers: ["Oskar Berg", "Astrid Lund"] },
    ...{ estimatesKr: [60_000, 85_000], note: "Ta norra ingången; glöm inte de stora nycklarna." },
    money: { deposit: { description: "Förskott vid bekräftelse", amountKr: 5_000 } },
    fields: { Syfte: "Planeringsdagar" },
    lines: [{ item: "Ladan", name: "Storsamling", from: "09:00", to: "17:00" }],
    requirements: [
      { list: "Kost", value: "Vegetarisk", quantity: 8 },
      { list: "Tillgänglighet", value: "Rullstol", quantity: 1 },
    ],
  },
  {
    title: "Kaffekoppen styrelsemöte",
    ...{ ...lunch, ref: "F4", customer: kaffe, type: "Möte", day: 5, from: "09:00" },
    ...{ to: "13:00", status: "Bekräftad", headcount: 12, assignee: "Oskar Berg" },
    fields: { Syfte: "Styrelsemöte" },
    money: { swishKr: 3_000, paymentDescription: "Delbetalning med Swish" },
    lines: [
      { item: "Vedboden", name: "Styrelsemöte", from: "09:00", to: "13:00" },
      { item: "Projektor", name: "Projektor", quantity: 1, from: "09:00", to: "13:00" },
      {
        ...{ item: "Förmiddagsfika", name: "Förmiddagsfika", from: "10:30", to: "10:50" },
        options: [{ name: "Kanelbulle" }],
      },
    ],
  },
  {
    title: "Bullbaket produktprovning",
    ...{ ref: "F5", customer: bullbaket, type: "Fest", day: 14, from: "18:00", to: "23:00" },
    ...{ quote: "Mousserande välkomstdrink", status: "Bekräftad", headcount: 80 },
    ...{ assignee: "Maja Ek", followers: ["Oskar Berg"] },
    fields: { Klädkod: "Valfri hatt" },
    lines: [
      { item: "Ladan", name: "Provningskväll", from: "18:00", to: "23:00" },
      { item: "Konfettikanon", name: "Final med smäll", quantity: 1, from: "22:00", to: "22:30" },
    ],
  },
  {
    title: "Påhittat Bygg litet möte",
    ...{ ref: "F6", customer: bygg, type: "Möte", day: 1, from: "10:00", to: "12:00" },
    ...{ template: "Litet möte", status: "Bekräftad", headcount: 4, assignee: "Maja Ek" },
  },
  {
    title: "Gem & Gem eftermiddagsfika",
    ...{ ref: "F7", customer: "Gem & Gem HB", type: "Möte", day: 4 },
    ...{ from: "13:00", to: "16:00", template: "Eftermiddagsfika", status: "Bekräftad" },
    ...{ headcount: 6, assignee: "Oskar Berg" },
  },
  {
    title: "Påhittat Bygg planeringsdag",
    ...{ ...lunch, ref: "F8", customer: bygg, type: "Möte", day: 6, from: "09:00" },
    ...{ to: "16:00", status: "Offert skickad", headcount: 25, assignee: "Oskar Berg" },
    ...{ estimatesKr: [35_000], fields: { Syfte: "Planeringsdag" } },
    lines: [{ item: "Höskullen", name: "Planeringsdag", from: "09:00", to: "16:00" }],
  },
  {
    title: "Glada Gäddan escape room-kväll",
    ...{ ref: "F9", customer: "Föreningen Glada Gäddan", type: "Fest", day: 9, from: "17:00" },
    ...{ to: "21:00", quote: "Escape room: Den försvunna häftapparaten", status: "Offert skickad" },
    ...{ headcount: 12, assignee: "Oskar Berg", fields: { Klädkod: "Vardaglig" } },
    lines: [
      {
        ...{ item: "Escape room: Den försvunna häftapparaten", name: "Escape room" },
        ...{ from: "18:00", to: "19:00" },
      },
    ],
  },
  {
    title: "Kaffekoppen höstkonferens",
    ...{ ref: "F10", customer: kaffe, type: "Möte", day: 45, from: "09:00", to: "17:00" },
    ...{ headcount: 100, assignee: "Oskar Berg", holdsUntilDay: 5, estimatesKr: [150_000] },
    fields: { Syfte: "Höstkonferens" },
    lines: [{ item: "Ladan", name: "Höstkonferens", from: "09:00", to: "17:00" }],
  },
  {
    title: "Bullbaket teamdag",
    ...{ ref: "F11", customer: bullbaket, type: "Möte", day: 20, from: "09:00", to: "16:00" },
    ...{ headcount: 10, assignee: "Maja Ek", holdsUntilDay: 10, estimatesKr: [24_000] },
    fields: { Syfte: "Teamdag" },
    lines: [{ item: "Mjölkrummet", name: "Teamdag", from: "09:00", to: "16:00" }],
  },
  {
    title: "Gem & Gem internat",
    ...{ ref: "F12", customer: "Gem & Gem HB", type: "Möte", day: 30 },
    ...{ from: "09:00", to: "17:00", status: "Visning", headcount: 35 },
    ...{ assignee: "Maja Ek", estimatesKr: [72_000], fields: { Syfte: "Internat" } },
  },
  {
    title: "Påhittat Bygg workshopdag",
    ...{ ...lunch, won: true, ref: "F13", customer: bygg, type: "Möte", day: 7 },
    ...{ from: "09:00", to: "16:00", status: "Slutantal låst", headcount: 16 },
    ...{ assignee: "Maja Ek", followers: ["Oskar Berg"], estimatesKr: [42_000] },
    fields: { Syfte: "Workshopdag" },
    lines: [
      { item: "Höskullen", name: "Workshoprum", from: "09:00", to: "16:00" },
      {
        ...{ item: "Förmiddagsfika", name: "Förmiddagsfika", from: "10:30", to: "10:50" },
        options: [{ name: "Fruktfat" }],
      },
      {
        ...{ item: "Arbetslunch", name: "Lunch", from: "12:00", to: "13:00" },
        options: [
          { name: "Ugnsbakad torsk, brynt smör", quantity: 10, unitPriceKr: 0 },
          { name: "Kikärtsgryta", quantity: 6, unitPriceKr: 0 },
        ],
      },
      {
        ...{ item: "Eftermiddagsfika", name: "Eftermiddagsfika", from: "14:30", to: "14:50" },
        options: [{ name: "Citronkaka" }],
      },
    ],
    requirements: [
      { list: "Kost", value: "Vegetarisk", quantity: 4 },
      { list: "Kost", value: "Vegansk", quantity: 2 },
      {
        list: "Allergener",
        value: "Jordnötter",
        quantity: 1,
        fields: { Allvarlighetsgrad: "Anafylaxi" },
      },
      { list: "Tillgänglighet", value: "Rullstol", quantity: 1 },
    ],
  },
];
