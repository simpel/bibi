import { getCatalog } from "@bibi/i18n";
import type { RunSheetExportLocale } from "./export-schema";
import type { RunSheetChange } from "./schema";

type ExportCopy = {
  document: {
    untitled: string;
    version: string;
    published: string;
    notPublished: string;
    fulfilled: string;
    responsibility: string;
    order: string;
    when: string;
    guests: string;
    current: string;
    notCurrent: string;
    page: string;
    of: string;
  };
  columns: { section: string; change: string; startsAt: string; endsAt: string; addOnTo: string };
  changes: Record<RunSheetChange["change"], string>;
};

/** The headings csv and pdf write, from the app's own messages (`runSheet` in operations.json). */
export type RunSheetExportLabels = {
  orderComments: string;
  facts: { order: string };
  onOrder: string;
  document: {
    tasks: string;
    needs: string;
    noTasks: string;
    columns: Record<
      "when" | "name" | "item" | "quantity" | "need" | "count" | "appliesTo" | "comments",
      string
    >;
  };
  export: ExportCopy;
};

/** The run sheet texts in the export's language; the same words the run sheet page uses. */
export function exportLabels({ locale }: { locale: RunSheetExportLocale }): RunSheetExportLabels {
  const catalog = getCatalog({ locale }) as unknown as { runSheet: RunSheetExportLabels };
  return catalog.runSheet;
}
