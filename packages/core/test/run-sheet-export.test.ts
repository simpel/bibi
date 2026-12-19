import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { csvField } from "../src/features/run-sheet/export-csv";
import {
  execute,
  exportRunSheet,
  generateRunSheet,
  publishRunSheet,
  type RunSheetExportInput,
} from "../src/index";
import { errorCode, testContext, unwrap } from "./helpers";
import { confirmOrder, runSheetSetup, setCount } from "./run-sheet-helpers";

type SetupResult = Awaited<ReturnType<typeof runSheetSetup>>;

const generate = ({ context, order, definition }: SetupResult) =>
  execute({
    operation: generateRunSheet,
    input: { orderId: order.id, runSheetDefinitionId: definition.id },
    context,
  });

type ExportInput = { setup: SetupResult; input: Partial<RunSheetExportInput> & { id: string } };
const exportIt = ({ setup, input }: ExportInput) =>
  execute({ operation: exportRunSheet, input, context: setup.context });

/** The text lines pdfkit drew: content streams inflated, each `[<hex> …] TJ` decoded. */
function pdfLines({ bytes }: { bytes: Buffer }): string[] {
  const raw = bytes.toString("latin1");
  const streams = [...raw.matchAll(/stream\r?\n([\s\S]*?)\r?\nendstream/g)].map((match) => {
    const body = Buffer.from(match[1] ?? "", "latin1");
    try {
      return inflateSync(body).toString("latin1");
    } catch {
      return "";
    }
  });
  return streams.flatMap((stream) =>
    [...stream.matchAll(/\[(.*?)\] TJ/g)].map((match) =>
      [...(match[1] ?? "").matchAll(/<([0-9a-f]*)>/g)]
        .map((hex) => Buffer.from(hex[1] ?? "", "hex").toString("latin1"))
        .join(""),
    ),
  );
}

describe("runSheet.export", () => {
  it("exports json with the header, the sections and the counts", async () => {
    const setup = await runSheetSetup();
    const runSheet = unwrap({ result: await generate(setup) });
    const file = unwrap({ result: await exportIt({ setup, input: { id: runSheet.id } }) });
    expect(file).toMatchObject({ mime: "application/json", encoding: "utf8" });
    expect(file.filename).toMatch(/^kitchen-order-.*-v1\.json$/);
    expect(file.size).toBe(Buffer.byteLength(file.content));
    const document = JSON.parse(file.content);
    expect(document.schemaVersion).toBe(1);
    expect(document.runSheet).toMatchObject({
      id: runSheet.id,
      title: "Kitchen order",
      version: 1,
      publishedAt: null,
      responsibility: { id: runSheet.responsibilityId },
    });
    expect(document.runSheet.responsibility.name).toEqual(expect.any(String));
    expect(document.fields).toEqual([{ key: setup.floor.key, name: "Floor" }]);
    expect(document.tasks).toHaveLength(1);
    expect(document.tasks[0]).toMatchObject({ itemName: "Älvsalen", change: null });
    expect(document.needs).toEqual([
      expect.objectContaining({ label: "Gluten", quantity: 5, appliesTo: null }),
    ]);
  });

  it("exports csv as UTF-8 with BOM, RFC 4180 quoting and one line per row", async () => {
    const setup = await runSheetSetup();
    const runSheet = unwrap({ result: await generate(setup) });
    const input = { id: runSheet.id, format: "csv" as const, locale: "sv" as const };
    const file = unwrap({ result: await exportIt({ setup, input }) });
    expect(file).toMatchObject({ mime: "text/csv; charset=utf-8", encoding: "utf8" });
    expect(file.content.startsWith("\uFEFF")).toBe(true);
    const lines = file.content.slice(1).trimEnd().split("\r\n");
    expect(lines).toHaveLength(4);
    expect(lines[0]).toContain("Floor");
    expect(lines[2]).toContain("Älvsalen");
    expect(lines[2]).toContain("Second");
    expect(lines[3]).toBe("Behov,,,,Gluten,,5,Hela bokningen,,,");
  });

  it("quotes csv fields that hold a quote, a comma or a line break", () => {
    expect(csvField({ value: "plain" })).toBe("plain");
    expect(csvField({ value: 'a "b"' })).toBe('"a ""b"""');
    expect(csvField({ value: "a, b" })).toBe('"a, b"');
    expect(csvField({ value: "a\nb" })).toBe('"a\nb"');
  });

  it("exports an A4 pdf, base64 encoded, with the title", async () => {
    const setup = await runSheetSetup();
    const runSheet = unwrap({ result: await generate(setup) });
    const input = { id: runSheet.id, format: "pdf" as const, locale: "en" as const };
    const file = unwrap({ result: await exportIt({ setup, input }) });
    expect(file).toMatchObject({ mime: "application/pdf", encoding: "base64" });
    const bytes = Buffer.from(file.content, "base64");
    expect(bytes.byteLength).toBe(file.size);
    expect(bytes.subarray(0, 5).toString("latin1")).toBe("%PDF-");
    const lines = pdfLines({ bytes });
    expect(lines).toContain("Kitchen order");
    expect(lines).toContain("What to deliver");
    expect(lines.some((line) => line.includes("Älvsalen"))).toBe(true);
  });

  it("exports another version, marks what changed and names when it was published", async () => {
    const setup = await runSheetSetup();
    await confirmOrder({ context: setup.context, orderId: setup.order.id });
    const first = unwrap({ result: await generate(setup) });
    const { context } = setup;
    unwrap({
      result: await execute({ operation: publishRunSheet, input: { id: first.id }, context }),
    });
    unwrap({ result: await setCount({ ...setup, id: setup.count.id, quantity: 7 }) });
    const second = unwrap({ result: await generate(setup) });
    const latest = JSON.parse(
      unwrap({ result: await exportIt({ setup, input: { id: second.id } }) }).content,
    );
    expect(latest.needs[0]).toMatchObject({ quantity: 7, change: "CHANGED" });
    const older = JSON.parse(
      unwrap({ result: await exportIt({ setup, input: { id: second.id, version: 1 } }) }).content,
    );
    expect(older.runSheet).toMatchObject({ id: first.id, version: 1, current: false });
    expect(older.runSheet.publishedAt).toEqual(expect.any(String));
    const missing = await exportIt({ setup, input: { id: second.id, version: 9 } });
    expect(errorCode({ result: missing })).toBe("NOT_FOUND");
  });

  it("leaves out names the caller may not read and refuses another organization", async () => {
    const setup = await runSheetSetup();
    const runSheet = unwrap({ result: await generate(setup) });
    const { organizationId } = setup.context;
    const reader = testContext({ organizationId, permissions: { runSheet: ["read"] } });
    const file = unwrap({
      result: await execute({
        operation: exportRunSheet,
        input: { id: runSheet.id },
        context: reader,
      }),
    });
    const document = JSON.parse(file.content);
    expect(document.runSheet.title).toBeNull();
    expect(document.runSheet.responsibility.name).toBeNull();
    expect(document.fields).toEqual([{ key: setup.floor.key, name: setup.floor.key }]);
    const other = await runSheetSetup();
    const foreign = await execute({
      operation: exportRunSheet,
      input: { id: runSheet.id },
      context: other.context,
    });
    expect(errorCode({ result: foreign })).toBe("NOT_FOUND");
  });
});
