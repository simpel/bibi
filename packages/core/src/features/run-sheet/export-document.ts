import { deriveRunSheetStatus, type RunSheetComment, type RunSheetDto } from "./schema";
import { type RunSheetChangeMark, runSheetSections } from "./sections";

/** Version of the exported json document; bumped on every breaking change (like `order.export`). */
export const RUN_SHEET_EXPORT_SCHEMA_VERSION = 1;

/** An included field: its key in row values and its name (the key when the name is not readable). */
export type ExportField = { key: string; name: string };

/** What the export adds to the version: names the caller may read, and the zone times are in. */
export type ExportFacts = {
  /** The definition's name; null without `template:read` (or archived). */
  title: string | null;
  /** The receiving responsibility's name; null without `responsibility:read` (or archived). */
  responsibilityName: string | null;
  fields: ExportField[];
  /** The organization's zone (ADR 0064): every time in csv and pdf is written in it. */
  timeZone: string;
};

type ExportRow = {
  key: string;
  change: RunSheetChangeMark;
  label: string;
  quantity: number | null;
  startsAt: string | null;
  endsAt: string | null;
};

export type ExportTask = ExportRow & {
  itemName: string | null;
  addOnTo: string | null;
  values: Record<string, unknown>;
  comments: RunSheetComment[];
};

export type ExportNeed = ExportRow & {
  /** The line the count applies to; null = the whole order. */
  appliesTo: string | null;
};

/** The exported document: the json format as is, and what csv and pdf render. */
export type RunSheetExportDocument = {
  schemaVersion: number;
  runSheet: {
    id: string;
    orderId: string;
    runSheetDefinitionId: string;
    title: string | null;
    version: number;
    current: boolean;
    status: ReturnType<typeof deriveRunSheetStatus>;
    publishedAt: string | null;
    fulfilledAt: string | null;
    responsibility: { id: string; name: string | null };
  };
  timeZone: string;
  order: {
    label: string;
    headcount: number | null;
    startsAt: string | null;
    endsAt: string | null;
    comments: RunSheetComment[];
  };
  fields: ExportField[];
  tasks: ExportTask[];
  needs: ExportNeed[];
  matches: RunSheetDto["matches"];
};

const iso = ({ value }: { value: Date | null }) => value?.toISOString() ?? null;

/** Field keys the rows carry, for a caller who cannot read the definition's fields. */
export const fieldsOfRows = ({ runSheet }: { runSheet: RunSheetDto }): ExportField[] =>
  [
    ...new Set(
      runSheet.content.rows.flatMap((row) => (row.kind === "ITEM" ? Object.keys(row.values) : [])),
    ),
  ].map((key) => ({ key, name: key }));

/** One run sheet version as an export: the sections the page shows, with ★ marks. */
export function toExportDocument({
  runSheet,
  facts,
}: {
  runSheet: RunSheetDto;
  facts: ExportFacts;
}): RunSheetExportDocument {
  const sections = runSheetSections({ runSheet });
  const row = ({ key, change, label, quantity, startsAt, endsAt }: ExportRow): ExportRow => ({
    key,
    change,
    label,
    quantity,
    startsAt,
    endsAt,
  });
  return {
    schemaVersion: RUN_SHEET_EXPORT_SCHEMA_VERSION,
    runSheet: {
      id: runSheet.id,
      orderId: runSheet.orderId,
      runSheetDefinitionId: runSheet.runSheetDefinitionId,
      title: facts.title,
      version: runSheet.version,
      current: runSheet.current,
      status: deriveRunSheetStatus(runSheet),
      publishedAt: iso({ value: runSheet.publishedAt }),
      fulfilledAt: iso({ value: runSheet.fulfilledAt }),
      responsibility: { id: runSheet.responsibilityId, name: facts.responsibilityName },
    },
    timeZone: facts.timeZone,
    order: {
      label: sections.order?.label ?? "",
      headcount: sections.order?.quantity ?? null,
      startsAt: sections.order?.startsAt ?? null,
      endsAt: sections.order?.endsAt ?? null,
      comments: sections.order?.comments ?? [],
    },
    fields: facts.fields,
    tasks: sections.tasks.map((task) => ({
      ...row(task),
      itemName: task.itemName,
      addOnTo: task.addOnTo ?? null,
      values: task.values,
      comments: task.comments,
    })),
    needs: sections.needs.map((need) => ({ ...row(need), appliesTo: need.appliesTo })),
    matches: runSheet.matches,
  };
}
