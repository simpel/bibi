import type { DemoOrder } from "../../order-types";

const widgets = "Wobbly Widgets Ltd";
const teapot = "Quantum Teapot Labs";
const moonbeam = "Moonbeam Bakeries Ltd";
const lunch = { quote: "Working lunch" };

/**
 * Locaura Inc's open orders across the pipeline: two leads that prebook a room (New), one at the site
 * visit, two quotes out, five Confirmed (two from predefined orders) and A13, whose final count
 * is locked: its kitchen order is published to the head chef and then revised by one more
 * vegetarian, so it shows two versions and a ★ change.
 */
export const locauraIncOpenOrders: readonly DemoOrder[] = [
  {
    title: "Unusual Measures planning days",
    ...{ ...lunch, ref: "A3", customer: "Department of Unusual Measures", type: "Meeting" },
    ...{ day: 3, from: "08:30", to: "17:00", status: "Confirmed", headcount: 60 },
    ...{ assignee: "Priya Shah", followers: ["Jordan Blake", "Alex Morgan"] },
    ...{ estimatesKr: [60_000, 85_000], note: "Use the north entrance; bring the big keys." },
    money: { deposit: { description: "Advance at confirmation", amountKr: 5_000 } },
    fields: { Purpose: "Planning days" },
    lines: [{ item: "The Big Idea", name: "Plenary", from: "09:00", to: "17:00" }],
    requirements: [
      { list: "Diet", value: "Vegetarian", quantity: 8 },
      { list: "Accessibility", value: "Wheelchair", quantity: 1 },
    ],
  },
  {
    title: "Quantum Teapot board meeting",
    ...{ ...lunch, ref: "A4", customer: teapot, type: "Meeting", day: 5, from: "09:00" },
    ...{ to: "13:00", status: "Confirmed", headcount: 12, assignee: "Jordan Blake" },
    fields: { Purpose: "Board meeting" },
    money: { paidKr: 3_000 },
    lines: [
      { item: "Think Tank", name: "Board meeting", from: "09:00", to: "13:00" },
      { item: "Projector", name: "Projector", quantity: 1, from: "09:00", to: "13:00" },
      {
        ...{ item: "Morning break", name: "Morning coffee", from: "10:30", to: "10:50" },
        options: [{ name: "Cinnamon swirl" }],
      },
    ],
  },
  {
    title: "Moonbeam Bakeries product tasting",
    ...{ ref: "A5", customer: moonbeam, type: "Party", day: 14, from: "18:00", to: "23:00" },
    ...{ quote: "Sparkling welcome drink", status: "Confirmed", headcount: 80 },
    ...{ assignee: "Priya Shah", followers: ["Jordan Blake"] },
    fields: { "Dress code": "Fancy hats" },
    lines: [
      { item: "The Big Idea", name: "Tasting evening", from: "18:00", to: "23:00" },
      { item: "Confetti cannon", name: "Grand finale", quantity: 1, from: "22:00", to: "22:30" },
    ],
  },
  {
    title: "Wobbly Widgets small meeting",
    ...{ ref: "A6", customer: widgets, type: "Meeting", day: 1, from: "10:00", to: "12:00" },
    ...{ template: "Small meeting", status: "Confirmed", headcount: 4, assignee: "Priya Shah" },
  },
  {
    title: "Paperclip Partners afternoon break",
    ...{ ref: "A7", customer: "Paperclip Partners LLP", type: "Meeting", day: 4 },
    ...{ from: "13:00", to: "16:00", template: "Afternoon break", status: "Confirmed" },
    ...{ headcount: 6, assignee: "Jordan Blake" },
  },
  {
    title: "Wobbly Widgets offsite",
    ...{ ...lunch, ref: "A8", customer: widgets, type: "Meeting", day: 6, from: "09:00" },
    ...{ to: "16:00", status: "Quote sent", headcount: 25, assignee: "Jordan Blake" },
    ...{ estimatesKr: [35_000], fields: { Purpose: "Offsite" } },
    lines: [{ item: "Eureka", name: "Offsite", from: "09:00", to: "16:00" }],
  },
  {
    title: "Rubber Duck Society escape room night",
    ...{ ref: "A9", customer: "The Rubber Duck Society", type: "Party", day: 9, from: "17:00" },
    ...{ to: "21:00", quote: "Escape room: The Missing Stapler", status: "Quote sent" },
    ...{ headcount: 12, assignee: "Jordan Blake", fields: { "Dress code": "Casual" } },
    lines: [
      {
        ...{ item: "Escape room: The Missing Stapler", name: "Escape room" },
        ...{ from: "18:00", to: "19:00" },
      },
    ],
  },
  {
    title: "Quantum Teapot autumn summit",
    ...{ ref: "A10", customer: teapot, type: "Meeting", day: 45, from: "09:00", to: "17:00" },
    ...{ headcount: 100, assignee: "Jordan Blake", holdsUntilDay: 5, estimatesKr: [150_000] },
    fields: { Purpose: "Summit" },
    lines: [{ item: "The Big Idea", name: "Summit", from: "09:00", to: "17:00" }],
  },
  {
    title: "Moonbeam Bakeries team day",
    ...{ ref: "A11", customer: moonbeam, type: "Meeting", day: 20, from: "09:00", to: "16:00" },
    ...{ headcount: 10, assignee: "Priya Shah", holdsUntilDay: 10, estimatesKr: [24_000] },
    fields: { Purpose: "Team day" },
    lines: [{ item: "Brainstorm", name: "Team day", from: "09:00", to: "16:00" }],
  },
  {
    title: "Paperclip Partners retreat",
    ...{ ref: "A12", customer: "Paperclip Partners LLP", type: "Meeting", day: 30 },
    ...{ from: "09:00", to: "17:00", status: "Site visit", headcount: 35 },
    ...{ assignee: "Priya Shah", estimatesKr: [72_000], fields: { Purpose: "Retreat" } },
  },
  {
    title: "Wobbly Widgets workshop day",
    ...{ ...lunch, won: true, ref: "A13", customer: widgets, type: "Meeting", day: 7 },
    ...{ from: "09:00", to: "16:00", status: "Final count locked", headcount: 16 },
    ...{ assignee: "Priya Shah", followers: ["Jordan Blake"], estimatesKr: [42_000] },
    fields: { Purpose: "Workshop day" },
    lines: [
      { item: "Eureka", name: "Workshop room", from: "09:00", to: "16:00" },
      {
        ...{ item: "Morning break", name: "Morning coffee", from: "10:30", to: "10:50" },
        options: [{ name: "Fruit platter" }],
      },
      {
        ...{ item: "Working lunch", name: "Lunch", from: "12:00", to: "13:00" },
        options: [
          { name: "Roast cod, brown butter", quantity: 10, unitPriceKr: 0 },
          { name: "Chickpea curry", quantity: 6, unitPriceKr: 0 },
        ],
      },
      {
        ...{ item: "Afternoon break", name: "Afternoon coffee", from: "14:30", to: "14:50" },
        options: [{ name: "Lemon drizzle cake" }],
      },
    ],
    requirements: [
      { list: "Diet", value: "Vegetarian", quantity: 4 },
      { list: "Diet", value: "Vegan", quantity: 2 },
      { list: "Allergens", value: "Peanuts", quantity: 1, fields: { Severity: "Anaphylaxis" } },
      { list: "Accessibility", value: "Wheelchair", quantity: 1 },
    ],
  },
];
