import { z } from "zod";
import { ExportFileSchema } from "../../shared/export-file-schema";

export const RUN_SHEET_EXPORT_FORMATS = ["json", "csv", "pdf"] as const;
export const RUN_SHEET_EXPORT_LOCALES = ["sv", "en"] as const;

export const RunSheetExportFormatSchema = z
  .enum(RUN_SHEET_EXPORT_FORMATS)
  .describe(
    "json: a versioned document; csv: one row per run sheet row (UTF-8 with BOM, opens in " +
      "Excel); pdf: an A4 document to print or mail",
  );

export const RunSheetExportInputSchema = z.object({
  id: z.string().min(1).describe("Id of a run sheet version (runSheet.list)"),
  version: z
    .number()
    .int()
    .min(1)
    .optional()
    .describe(
      "Another version of the same run sheet (same order and definition); default: the version " +
        "`id` names",
    ),
  format: RunSheetExportFormatSchema.default("json"),
  locale: z
    .enum(RUN_SHEET_EXPORT_LOCALES)
    .optional()
    .describe("Language of headings and dates in csv and pdf; default: the caller's language"),
});

export const RunSheetExportOutputSchema = ExportFileSchema;

export type RunSheetExportFormat = z.infer<typeof RunSheetExportFormatSchema>;
export type RunSheetExportLocale = (typeof RUN_SHEET_EXPORT_LOCALES)[number];
export type RunSheetExportInput = z.infer<typeof RunSheetExportInputSchema>;
export type RunSheetExport = z.infer<typeof RunSheetExportOutputSchema>;
