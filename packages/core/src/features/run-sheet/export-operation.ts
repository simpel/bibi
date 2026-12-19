import { ok } from "../../errors/result";
import { defineOperation } from "../../operations/define-operation";
import { toExportFile } from "../../shared/export-file";
import { renderRunSheetCsv } from "./export-csv";
import { toExportDocument } from "./export-document";
import { exportLabels } from "./export-labels";
import { exportLocale, loadExportFacts, loadExportVersion } from "./export-load";
import { renderRunSheetPdf } from "./export-pdf";
import { RunSheetExportInputSchema, RunSheetExportOutputSchema } from "./export-schema";
import { fileSlug } from "./export-text";

const MIME = {
  json: "application/json",
  csv: "text/csv; charset=utf-8",
  pdf: "application/pdf",
} as const;

export const exportRunSheet = defineOperation({
  name: "runSheet.export",
  kind: "query",
  description:
    "Export one run sheet version for handover outside the system, as json (a versioned " +
    "document), csv (one row per run sheet row, UTF-8 with BOM for Excel) or pdf (A4). Holds " +
    "what the run sheet page shows: name, version, when it was published, the receiving " +
    "responsibility, the order and its time, what to deliver with the included fields and " +
    "comments, and the requirement counts, with the changes since the last published version " +
    "named. `version` picks another version of the same run sheet. Returns the file name, media " +
    "type, encoding (pdf is base64) and content.",
  input: RunSheetExportInputSchema,
  output: RunSheetExportOutputSchema,
  permission: "runSheet:read",
  handler: async ({ input, context }) => {
    const found = await loadExportVersion({ context, input });
    if (!found.ok) return found;
    const runSheet = found.value;
    const facts = await loadExportFacts({ context, runSheet });
    const document = toExportDocument({ runSheet, facts });
    // e.g. `kitchen-order-kick-off-41-v3.pdf`: the run sheet, its order and the version.
    const name = fileSlug({ text: `${facts.title ?? "run-sheet"} ${document.order.label}` });
    const filename = `${name}-v${runSheet.version}.${input.format}`;
    const mime = MIME[input.format];
    if (input.format === "json") {
      const body = JSON.stringify(document, null, 2);
      return ok({ value: toExportFile({ filename, mime, body }) });
    }
    const locale = await exportLocale({ context, locale: input.locale });
    const labels = exportLabels({ locale });
    const body =
      input.format === "csv"
        ? renderRunSheetCsv({ document, labels })
        : await renderRunSheetPdf({ document, labels, locale });
    return ok({ value: toExportFile({ filename, mime, body }) });
  },
});
