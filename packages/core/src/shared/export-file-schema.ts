import { z } from "zod";

/**
 * A document exported for handover outside the system (`order.export`, `runSheet.export`): one
 * shape for every export, so each surface downloads it the same way.
 */
export const ExportFileSchema = z.object({
  filename: z.string(),
  mime: z.string().describe("Media type, e.g. application/json, text/csv or application/pdf"),
  encoding: z
    .enum(["utf8", "base64"])
    .describe("utf8: `content` is the text itself; base64: binary bytes (pdf), base64 encoded"),
  size: z.number().int().describe("Size of the file in bytes"),
  content: z.string().describe("The exported document, in `encoding`"),
});

export type ExportFile = z.infer<typeof ExportFileSchema>;
