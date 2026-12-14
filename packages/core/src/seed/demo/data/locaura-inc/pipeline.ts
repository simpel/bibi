import { conferenceEstateOrderStatuses } from "../../../../templates/order-statuses/conference-estate";
import type { DemoTask } from "../../task-types";
import type { DemoGridCell, DemoPipeline } from "../../types";

type Row = { statuses: readonly string[]; types: readonly string[]; state: string };

const BEFORE_DEAL = ["New", "Site visit", "Quote sent"];
const FOOD = ["Dish", "Drink", "Meal"];

const rows: readonly Row[] = [
  { statuses: BEFORE_DEAL, types: ["Room"], state: "Prebooked" },
  { statuses: BEFORE_DEAL, types: ["Activity"], state: "Planned" },
  { statuses: ["Confirmed"], types: ["Room", "Equipment"], state: "Booked" },
  { statuses: ["Confirmed"], types: FOOD, state: "Ordered" },
  { statuses: ["Confirmed"], types: ["Activity"], state: "Confirmed" },
  { statuses: ["Final count locked"], types: FOOD, state: "Locked" },
];

/**
 * Locaura Inc's pipeline: the "Conference estate" statuses; the grid prebooks rooms and plans
 * activities before the deal, books and orders from Confirmed on, and locks the food when the
 * final count is locked, so the kitchen order gets its rows.
 */
export const locauraIncPipeline: DemoPipeline = {
  statuses: conferenceEstateOrderStatuses,
  cells: rows.flatMap(({ statuses, types, state }) =>
    statuses.flatMap((orderStatus) =>
      types.map((type): DemoGridCell => ({ orderStatus, type, state })),
    ),
  ),
  restrictedMoves: [{ from: "Final count locked", to: ["Completed", "Cancelled"] }],
};

/** Locaura Inc's tasks: a site visit on the board, one done, a headcount due and a plain to-do. */
export const locauraIncTasks: readonly DemoTask[] = [
  {
    ...{ type: "Site visit", customer: "Quantum Teapot Labs" },
    items: [{ item: "The Big Idea", hold: "RELATED" }],
    ...{ weekday: 3, due: "14:00", assignee: "Jordan Blake", status: "Site visit" },
    note: "Wants to see if the auditorium fits 100 people and one very large teapot.",
  },
  {
    ...{ type: "Site visit", customer: "Department of Unusual Measures", order: "A3" },
    items: [{ item: "The Big Idea", hold: "RELATED" }],
    ...{ day: -14, due: "10:00", assignee: "Priya Shah", doneDay: -14 },
    note: "The Big Idea for the plenary, about 60 people. Measured the doors twice.",
  },
  {
    ...{ type: "Final headcount due", customer: "Wobbly Widgets Ltd", order: "A13" },
    ...{ day: 5, due: "12:00", assignee: "Priya Shah" },
    note: "Penny confirms the final number for lunch.",
  },
  {
    type: "To-do",
    assignee: "Alex Morgan",
    note: "Order flipchart pens that actually work.",
  },
];
