import { formatWallClock } from "../../time/format-wall-clock";
import type { ExportNeed, ExportTask, RunSheetExportDocument } from "./export-document";
import type { RunSheetExportLabels } from "./export-labels";
import { commentsText, valueText } from "./export-text";
import type { RunSheetComment } from "./schema";

/** Excel reads a UTF-8 file as UTF-8 (å ä ö) only with the byte order mark first. */
const BOM = "\uFEFF";
const CRLF = "\r\n";

/** One field as RFC 4180 writes it: quoted when it holds a quote, comma or line break. */
export function csvField({ value }: { value: string }): string {
  return /[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}

type Cells = Record<string, string>;
type RenderInput = { document: RunSheetExportDocument; labels: RunSheetExportLabels };

const COLUMNS = [
  "section",
  "change",
  "startsAt",
  "endsAt",
  "name",
  "item",
  "quantity",
  "appliesTo",
  "addOnTo",
] as const;

function header({ document, labels }: RenderInput): string[] {
  const { columns } = labels.document;
  const own = labels.export.columns;
  const names: Record<(typeof COLUMNS)[number], string> = {
    section: own.section,
    change: own.change,
    startsAt: own.startsAt,
    endsAt: own.endsAt,
    name: columns.name,
    item: columns.item,
    quantity: columns.quantity,
    appliesTo: columns.appliesTo,
    addOnTo: own.addOnTo,
  };
  return [
    ...COLUMNS.map((column) => names[column]),
    ...document.fields.map((field) => field.name),
    columns.comments,
  ];
}

type LineInput = RenderInput & {
  cells: Cells;
  values?: Record<string, unknown>;
  comments?: RunSheetComment[];
};

/** One csv line: the fixed columns, then the included fields, then the comments. */
const line = ({ document, cells, values = {}, comments = [] }: LineInput) => [
  ...COLUMNS.map((column) => cells[column] ?? ""),
  ...document.fields.map((field) => valueText({ value: values[field.key] })),
  commentsText({ comments, separator: "\n" }),
];

type RowCellsInput = RenderInput & { row: ExportTask | ExportNeed };

/** The cells every task and need has: its ★ change, times, label and quantity. */
function rowCells({ document, labels, row }: RowCellsInput): Cells {
  const at = ({ value }: { value: string | null }) =>
    value ? formatWallClock({ instant: new Date(value), timeZone: document.timeZone }) : "";
  return {
    change: row.change ? labels.export.changes[row.change] : "",
    startsAt: at({ value: row.startsAt }),
    endsAt: at({ value: row.endsAt }),
    name: row.label,
    quantity: valueText({ value: row.quantity }),
  };
}

/**
 * The run sheet as csv: a header, then one line per run sheet row (the order, what to deliver,
 * the counted needs) with ★ changes named; times on the organization's wall clock.
 */
export function renderRunSheetCsv({ document, labels }: RenderInput): string {
  const input = { document, labels };
  const { order } = document;
  const orderRow = { ...order, key: "", change: null, quantity: order.headcount, appliesTo: null };
  const lines = [
    header(input),
    line({
      ...input,
      cells: { ...rowCells({ ...input, row: orderRow }), section: labels.facts.order },
      comments: order.comments,
    }),
    ...document.tasks.map((task) =>
      line({
        ...input,
        cells: {
          ...rowCells({ ...input, row: task }),
          section: labels.document.tasks,
          item: task.itemName ?? "",
          addOnTo: task.addOnTo ?? "",
        },
        values: task.values,
        comments: task.comments,
      }),
    ),
    ...document.needs.map((need) =>
      line({
        ...input,
        cells: {
          ...rowCells({ ...input, row: need }),
          section: labels.document.needs,
          appliesTo: need.appliesTo ?? labels.onOrder,
        },
      }),
    ),
  ];
  const text = lines.map((cells) => cells.map((value) => csvField({ value })).join(",")).join(CRLF);
  return `${BOM}${text}${CRLF}`;
}
