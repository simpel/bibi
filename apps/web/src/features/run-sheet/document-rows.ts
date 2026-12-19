import {
  type DateTimeFormat,
  type RunSheetChangeMark,
  type RunSheetDto,
  type RunSheetRow,
  runSheetSections,
} from "@bibi/core/schemas";

export type ChangeMark = RunSheetChangeMark;

/** One thing to deliver: a line of the order, with the fields the run sheet includes. */
export type RunSheetTaskRow = {
  key: string;
  change: ChangeMark;
  /** ISO start, for sorting; null when the line has no time. */
  startsAt: string | null;
  when: string;
  name: string;
  item: string;
  quantity: number | null;
  /** An add-on to another row, or to a line that is not on this run sheet. */
  addOnTo: string | null;
  fields: Record<string, string>;
  /** Comments on the line (ADR 0115), oldest first. */
  comments: RunSheetRow["comments"];
};

/** One counted need, e.g. Gluten × 5, on the whole order or on one line. */
export type RunSheetNeedRow = {
  key: string;
  change: ChangeMark;
  need: string;
  quantity: number | null;
  appliesTo: string;
};

export type DocumentRowsInput = {
  runSheet: Pick<RunSheetDto, "content" | "changes">;
  dates: DateTimeFormat;
  /** Shown for a need that counts for the whole order. */
  wholeOrder: string;
};

const text = ({ value }: { value: unknown }) =>
  value === null || value === undefined
    ? ""
    : Array.isArray(value)
      ? value.join(", ")
      : String(value);

const when = ({ row, dates }: { row: RunSheetRow; dates: DateTimeFormat }) =>
  row.startsAt && row.endsAt ? dates.dateTimeRange({ start: row.startsAt, end: row.endsAt }) : "";

/**
 * The rows of a run sheet version as two tables, what to deliver and the counted needs, plus the
 * comments on the whole order.
 */
export function documentRows({ runSheet, dates, wholeOrder }: DocumentRowsInput) {
  const sections = runSheetSections({ runSheet });
  const tasks: RunSheetTaskRow[] = sections.tasks.map((row) => ({
    key: row.key,
    change: row.change,
    startsAt: row.startsAt,
    when: when({ row, dates }),
    name: row.label,
    item: row.itemName ?? "",
    quantity: row.quantity,
    addOnTo: row.addOnTo ?? null,
    fields: Object.fromEntries(
      Object.entries(row.values).map(([key, value]) => [key, text({ value })]),
    ),
    comments: row.comments,
  }));
  const needs: RunSheetNeedRow[] = sections.needs.map((row) => ({
    key: row.key,
    change: row.change,
    need: row.label,
    quantity: row.quantity,
    appliesTo: row.appliesTo ?? wholeOrder,
  }));
  return { tasks, needs, orderComments: sections.order?.comments ?? [] };
}
