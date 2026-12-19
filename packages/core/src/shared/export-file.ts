import type { ExportFile } from "./export-file-schema";

export type ToExportFileInput = {
  filename: string;
  mime: string;
  /** Text is sent as is (utf8); bytes are base64 encoded. */
  body: string | Uint8Array;
};

/** The `ExportFile` of a text or a binary document, with its size in bytes. */
export function toExportFile({ filename, mime, body }: ToExportFileInput): ExportFile {
  if (typeof body === "string") {
    return { filename, mime, encoding: "utf8", size: Buffer.byteLength(body), content: body };
  }
  const content = Buffer.from(body).toString("base64");
  return { filename, mime, encoding: "base64", size: body.byteLength, content };
}
