import type { DemoOrder } from "../../order-types";

const lunch = { quote: "Working lunch" };
const day = ({ item, name }: { item: string; name: string }) => ({
  item,
  name,
  from: "09:00",
  to: "16:00",
});

/**
 * Locaura Inc's past and closed orders: A1 invoiced and paid, A2 invoiced and overdue, three won (an
 * accepted quote, then Completed) and two lost, so Financials and the dashboard have history.
 */
export const locauraIncClosedOrders: readonly DemoOrder[] = [
  {
    title: "Wobbly Widgets kickoff",
    ...{ ref: "A1", customer: "Wobbly Widgets Ltd", type: "Meeting", day: -21, from: "08:30" },
    ...{ to: "17:00", status: "Completed", headcount: 40, assignee: "Priya Shah" },
    ...{ followers: ["Jordan Blake"], fields: { Purpose: "Kickoff" } },
    lines: [
      { item: "The Big Idea", name: "Kickoff", from: "09:00", to: "17:00" },
      { item: "Working lunch", name: "Lunch", from: "12:00", to: "13:00" },
    ],
    money: { invoice: { paid: true, dueDay: 30 } },
  },
  {
    title: "Moonbeam Bakeries summer party",
    ...{ ref: "A2", customer: "Moonbeam Bakeries Ltd", type: "Party", day: -10, from: "17:00" },
    ...{ to: "23:00", status: "Completed", headcount: 60, assignee: "Priya Shah" },
    ...{ followers: ["Alex Morgan"], fields: { "Dress code": "Smart casual" } },
    lines: [{ item: "Three-course dinner", name: "Dinner", from: "19:00", to: "22:00" }],
    money: { invoice: { paid: false, dueDay: -5 } },
  },
  {
    title: "Paperclip Partners strategy day",
    ...{ ...lunch, won: true, ref: "W1", customer: "Paperclip Partners LLP", type: "Meeting" },
    ...{ day: -40, from: "09:00", to: "16:00", status: "Completed", headcount: 30 },
    ...{ assignee: "Priya Shah", followers: ["Jordan Blake"], fields: { Purpose: "Strategy" } },
    lines: [day({ item: "Eureka", name: "Strategy day" })],
  },
  {
    title: "Unusual Measures training day",
    ...{ ...lunch, won: true, ref: "W2", customer: "Department of Unusual Measures" },
    ...{ type: "Meeting", day: -75, from: "09:00", to: "16:00", status: "Completed" },
    ...{ headcount: 45, assignee: "Jordan Blake", fields: { Purpose: "Training day" } },
    lines: [day({ item: "The Big Idea", name: "Training day" })],
  },
  {
    title: "Quantum Teapot hackathon",
    ...{ ...lunch, won: true, ref: "W3", customer: "Quantum Teapot Labs", type: "Meeting" },
    ...{ day: -110, from: "09:00", to: "16:00", status: "Completed", headcount: 20 },
    ...{ assignee: "Jordan Blake", estimatesKr: [40_000], fields: { Purpose: "Hackathon" } },
    lines: [day({ item: "Think Tank", name: "Hackathon" })],
  },
  {
    title: "Quantum Teapot product launch",
    ...{ ref: "X1", customer: "Quantum Teapot Labs", type: "Party", day: -55, from: "18:00" },
    ...{ to: "23:00", status: "Lost", reason: "Went with a castle", headcount: 90 },
    ...{ assignee: "Jordan Blake", estimatesKr: [110_000, 95_000] },
  },
  {
    title: "Rubber Duck Society annual meeting",
    ...{ ref: "X2", customer: "The Rubber Duck Society", type: "Meeting", day: -30 },
    ...{ from: "18:00", to: "21:00", status: "Cancelled", headcount: 25 },
    ...{ reason: "The members could not agree on a date", assignee: "Priya Shah" },
    ...{ estimatesKr: [18_000], fields: { Purpose: "Annual meeting" } },
  },
];
