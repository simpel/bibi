import type { RunSheetChange, RunSheetDto, RunSheetRow } from "./schema";

/** How a row differs from the last published version (★), or null when it does not. */
export type RunSheetChangeMark = RunSheetChange["change"] | null;

/** A row of a section with its ★ mark. */
export type RunSheetSectionRow = RunSheetRow & { change: RunSheetChangeMark };

/** A counted need with the label of the line it applies to; null = the whole order. */
export type RunSheetNeedSectionRow = RunSheetSectionRow & { appliesTo: string | null };

export type RunSheetSections = {
  /** The ORDER row: the order's label, time and headcount. */
  order: RunSheetRow | null;
  /** What to deliver: ITEM rows in content order, then removed ones. */
  tasks: RunSheetSectionRow[];
  /** The counted needs: REQUIREMENT rows, then removed ones. */
  needs: RunSheetNeedSectionRow[];
};

/** A REMOVED change has no row left in the content; it is listed with what the change kept. */
const removedRow = ({ change }: { change: RunSheetChange }): RunSheetRow => ({
  kind: change.kind,
  key: change.key,
  parentKey: null,
  label: change.label,
  itemName: null,
  quantity: null,
  startsAt: null,
  endsAt: null,
  values: {},
  comments: [],
});

/**
 * A run sheet version as it is shown and exported: the order, what to deliver and the counted
 * needs, each row marked ★ when it changed since the last published version. Removed rows are
 * listed last with their label, so a receiver sees what went away.
 */
export function runSheetSections({
  runSheet,
}: {
  runSheet: Pick<RunSheetDto, "content" | "changes">;
}): RunSheetSections {
  const marks = new Map(runSheet.changes.map((change) => [change.key, change.change]));
  const removed = runSheet.changes.filter((change) => change.change === "REMOVED");
  const rows = [...runSheet.content.rows, ...removed.map((change) => removedRow({ change }))];
  const names = new Map(rows.map((row) => [row.key, row.label]));
  const marked = ({ row }: { row: RunSheetRow }) => ({
    ...row,
    change: marks.get(row.key) ?? null,
  });
  return {
    order: rows.find((row) => row.kind === "ORDER") ?? null,
    tasks: rows.filter((row) => row.kind === "ITEM").map((row) => marked({ row })),
    needs: rows
      .filter((row) => row.kind === "REQUIREMENT")
      .map((row) => ({
        ...marked({ row }),
        appliesTo: row.parentKey ? (names.get(row.parentKey) ?? "") : null,
      })),
  };
}
