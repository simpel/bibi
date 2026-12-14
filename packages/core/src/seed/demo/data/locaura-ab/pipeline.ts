import type { DemoTask } from "../../task-types";
import type { DemoGridCell, DemoPipeline } from "../../types";
import { locauraAbStatuses } from "./states";

type Row = { statuses: readonly string[]; types: readonly string[]; state: string };

const BEFORE_DEAL = ["Ny", "Visning", "Offert skickad"];
const FOOD = ["Rätt", "Dryck", "Måltid"];

const rows: readonly Row[] = [
  { statuses: BEFORE_DEAL, types: ["Lokal"], state: "Preliminär" },
  { statuses: BEFORE_DEAL, types: ["Aktivitet"], state: "Planerad" },
  { statuses: ["Bekräftad"], types: ["Lokal", "Utrustning"], state: "Bokad" },
  { statuses: ["Bekräftad"], types: FOOD, state: "Beställd" },
  { statuses: ["Bekräftad"], types: ["Aktivitet"], state: "Bekräftad" },
  { statuses: ["Slutantal låst"], types: FOOD, state: "Låst" },
];

/**
 * Locaura AB's pipeline: Locaura Inc's in Swedish. The grid prebooks before the deal, books and
 * orders from Bekräftad on and locks the food at Slutantal låst, so the kitchen order fills.
 */
export const locauraAbPipeline: DemoPipeline = {
  statuses: locauraAbStatuses,
  cells: rows.flatMap(({ statuses, types, state }) =>
    statuses.flatMap((orderStatus) =>
      types.map((type): DemoGridCell => ({ orderStatus, type, state })),
    ),
  ),
  restrictedMoves: [{ from: "Slutantal låst", to: ["Genomförd", "Avbokad"] }],
  boardName: "Bokningsflöde",
};

/** Locaura AB's tasks: a visit on the board, one done, a final count due and a to-do. */
export const locauraAbTasks: readonly DemoTask[] = [
  {
    ...{ type: "Visning", customer: "Kaffekoppen Konsult AB" },
    items: [{ item: "Ladan", hold: "RELATED" }],
    ...{ weekday: 3, due: "14:00", assignee: "Oskar Berg", status: "Visning" },
    note: "Vill se om Ladan rymmer 100 personer och en mycket stor kaffekanna.",
  },
  {
    ...{ type: "Visning", customer: "Exempelkommunen", order: "F3" },
    items: [{ item: "Ladan", hold: "RELATED" }],
    ...{ day: -14, due: "10:00", assignee: "Maja Ek", doneDay: -14 },
    note: "Ladan för storsamlingen, cirka 60 personer. Dörrarna uppmätta två gånger.",
  },
  {
    ...{ type: "Slutantal", customer: "Påhittat Bygg AB", order: "F13" },
    ...{ day: 5, due: "12:00", assignee: "Maja Ek" },
    note: "Karin bekräftar slutantalet till lunchen.",
  },
  {
    type: "Att göra",
    assignee: "Astrid Lund",
    note: "Beställ pennor till blädderblocken som faktiskt fungerar.",
  },
];
