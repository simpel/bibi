import type { ExportFile } from "@bibi/core/schemas";
import { downloadBytes } from "./download-bytes";
import { downloadText } from "./download-text";

/** Hands an export (`order.export`, `runSheet.export`) to the browser as a file download. */
export function downloadExportFile({ file }: { file: ExportFile }): void {
  if (file.encoding === "base64") {
    downloadBytes({ base64: file.content, filename: file.filename, mimeType: file.mime });
    return;
  }
  // `downloadText` adds the charset itself.
  const mimeType = file.mime.split(";")[0]?.trim() || "text/plain";
  downloadText({ text: file.content, filename: file.filename, mimeType });
}
