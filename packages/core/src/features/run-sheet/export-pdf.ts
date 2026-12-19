import PDFDocument from "pdfkit";
import { createDateTimeFormat, type DateTimeFormat } from "../../time/date-time-format";
import type { RunSheetExportDocument } from "./export-document";
import type { RunSheetExportLabels } from "./export-labels";
import { drawTable, ensureSpace, MARGIN, pdfText, type TableRow } from "./export-pdf-table";
import type { RunSheetExportLocale } from "./export-schema";
import { commentsText, valueText } from "./export-text";

type RenderInput = {
  document: RunSheetExportDocument;
  labels: RunSheetExportLabels;
  locale: RunSheetExportLocale;
};
type Doc = { doc: PDFKit.PDFDocument };
type Ctx = Doc & RenderInput & { dates: DateTimeFormat };

const span = ({
  dates,
  startsAt,
  endsAt,
}: Pick<Ctx, "dates"> & Record<"startsAt" | "endsAt", string | null>) =>
  startsAt && endsAt ? dates.dateTimeRange({ start: startsAt, end: endsAt }) : "";

const heading = ({ doc, text }: Doc & { text: string }) => {
  ensureSpace({ doc, height: 60 });
  doc.moveDown(0.8).font("Helvetica-Bold").fontSize(13).fillColor("black");
  doc.text(pdfText({ text }), MARGIN).moveDown(0.3);
};

/** Title, version, published or not, the responsibility, then the order with its time. */
function drawHead({ doc, document, labels, dates }: Ctx) {
  const copy = labels.export.document;
  const { runSheet, order } = document;
  doc
    .font("Helvetica-Bold")
    .fontSize(20)
    .text(pdfText({ text: runSheet.title ?? copy.untitled }));
  const published = runSheet.publishedAt
    ? `${copy.published} ${dates.dateTime({ instant: runSheet.publishedAt })}`
    : copy.notPublished;
  const meta = [
    `${copy.version} ${runSheet.version}`,
    runSheet.current ? copy.current : copy.notCurrent,
    published,
    runSheet.fulfilledAt
      ? `${copy.fulfilled} ${dates.dateTime({ instant: runSheet.fulfilledAt })}`
      : null,
    runSheet.responsibility.name ? `${copy.responsibility}: ${runSheet.responsibility.name}` : null,
  ];
  doc.moveDown(0.2).font("Helvetica").fontSize(9.5).fillColor("#555555");
  doc.text(pdfText({ text: meta.filter(Boolean).join(" · ") }));
  const facts = [
    `${copy.order}: ${order.label}`,
    span({ dates, ...order }) ? `${copy.when}: ${span({ dates, ...order })}` : null,
    order.headcount === null ? null : `${copy.guests}: ${order.headcount}`,
  ];
  doc.moveDown(0.6).fontSize(11).fillColor("black");
  for (const fact of facts) if (fact) doc.text(pdfText({ text: fact }));
  if (order.comments.length > 0) {
    heading({ doc, text: labels.orderComments });
    const text = commentsText({ comments: order.comments, separator: "\n", replyMark: "> " });
    doc.font("Helvetica").fontSize(9.5).text(pdfText({ text }));
  }
}

function taskRows({ document, labels, dates }: Ctx): TableRow[] {
  return document.tasks.map((task) => {
    const fields = document.fields
      .map((field) => [field.name, valueText({ value: task.values[field.key] })] as const)
      .filter(([, value]) => value !== "")
      .map(([name, value]) => `${name}: ${value}`);
    const comments = commentsText({ comments: task.comments, separator: "\n", replyMark: "> " });
    const notes = [
      task.change ? labels.export.changes[task.change] : "",
      task.addOnTo ? `${labels.export.columns.addOnTo}: ${task.addOnTo}` : "",
      fields.join(" · "),
      comments,
    ];
    const cells = [
      span({ dates, ...task }),
      task.label,
      task.itemName ?? "",
      valueText({ value: task.quantity }),
    ];
    return { cells, notes: notes.filter((note) => note !== "") };
  });
}

function drawSections({ doc, document, labels, locale, dates }: Ctx) {
  const ctx = { doc, document, labels, locale, dates };
  const columns = labels.document.columns;
  heading({ doc, text: labels.document.tasks });
  if (document.tasks.length === 0)
    doc
      .font("Helvetica")
      .fontSize(9.5)
      .text(pdfText({ text: labels.document.noTasks }));
  else {
    const header = [columns.when, columns.name, columns.item, columns.quantity];
    const shares = [3, 4, 3, 1];
    drawTable({
      doc,
      columns: header.map((text, index) => ({ header: text, share: shares[index] ?? 1 })),
      rows: taskRows(ctx),
    });
  }
  if (document.needs.length === 0) return;
  heading({ doc, text: labels.document.needs });
  const rows = document.needs.map((need) => ({
    cells: [need.label, valueText({ value: need.quantity }), need.appliesTo ?? labels.onOrder],
    notes: need.change ? [labels.export.changes[need.change]] : [],
  }));
  const header = [columns.need, columns.count, columns.appliesTo];
  drawTable({
    doc,
    columns: header.map((text, index) => ({ header: text, share: [4, 1, 4][index] ?? 1 })),
    rows,
  });
}

/** `Page 1 of 2` at the foot of every page. */
function drawPageNumbers({ doc, labels }: Doc & Pick<RenderInput, "labels">) {
  const { page, of } = labels.export.document;
  const range = doc.bufferedPageRange();
  for (let index = range.start; index < range.start + range.count; index += 1) {
    doc.switchToPage(index);
    // The footer sits in the bottom margin; without lifting it pdfkit would start a new page.
    const { bottom } = doc.page.margins;
    doc.page.margins.bottom = 0;
    const y = doc.page.height - MARGIN / 2 - 8;
    doc.font("Helvetica").fontSize(8).fillColor("#555555");
    doc.text(pdfText({ text: `${page} ${index + 1} ${of} ${range.count}` }), MARGIN, y, {
      width: doc.page.width - MARGIN * 2,
      align: "right",
      lineBreak: false,
    });
    doc.page.margins.bottom = bottom;
  }
}

/** The run sheet as a simple A4 pdf in the built-in Helvetica, times in the organization's zone. */
export function renderRunSheetPdf({ document, labels, locale }: RenderInput): Promise<Uint8Array> {
  const doc = new PDFDocument({
    size: "A4",
    margin: MARGIN,
    bufferPages: true,
    info: { Title: pdfText({ text: document.runSheet.title ?? labels.export.document.untitled }) },
  });
  const dates = createDateTimeFormat({
    locale,
    timeZone: document.timeZone,
    formats: { dateFormat: null, clockFormat: null },
  });
  const chunks: Uint8Array[] = [];
  const done = new Promise<Uint8Array>((resolve, reject) => {
    doc.on("data", (chunk: Uint8Array) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });
  const ctx = { doc, document, labels, locale, dates };
  drawHead(ctx);
  drawSections(ctx);
  drawPageNumbers({ doc, labels });
  doc.end();
  return done;
}
