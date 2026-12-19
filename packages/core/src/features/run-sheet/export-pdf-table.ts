/** The pdf's page margin in points (A4 is 595 × 842). */
export const MARGIN = 48;
const GAP = 8;
const BODY = 9.5;
const NOTE = 8.5;
const MUTED = "#555555";
const RULE = "#cccccc";

// The extra characters WinAnsi (the built-in fonts' encoding) has above Latin-1.
const WIN_ANSI_EXTRA = new Set("€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ");

/**
 * Text the built-in Helvetica can draw: Latin-1 (å ä ö é ü …) and WinAnsi's extras; anything
 * else (emoji, other scripts) becomes `?` rather than a broken glyph.
 */
export function pdfText({ text }: { text: string }): string {
  return [...text.normalize("NFC")]
    .map((char) => ((char.codePointAt(0) ?? 0) <= 0xff || WIN_ANSI_EXTRA.has(char) ? char : "?"))
    .join("");
}

/** Starts a new page when `height` more points would run into the bottom margin. */
export function ensureSpace({ doc, height }: { doc: PDFKit.PDFDocument; height: number }) {
  const bottom = doc.page.height - doc.page.margins.bottom;
  if (doc.y + height <= bottom) return false;
  doc.addPage();
  return true;
}

export type TableColumn = { header: string /** Share of the page width. */; share: number };

/** One table row: its cells, then notes (fields, comments, the change) across the full width. */
export type TableRow = { cells: string[]; notes: string[] };

type Doc = { doc: PDFKit.PDFDocument };
type TableInput = Doc & { columns: TableColumn[]; rows: TableRow[] };

const contentWidth = ({ doc }: Doc) => doc.page.width - MARGIN * 2;

function widths({ doc, columns }: Doc & { columns: TableColumn[] }) {
  const total = columns.reduce((sum, column) => sum + column.share, 0);
  return columns.map((column) => (contentWidth({ doc }) * column.share) / total);
}

function drawHeader({ doc, columns }: Doc & { columns: TableColumn[] }) {
  const cellWidths = widths({ doc, columns });
  const top = doc.y;
  let x = MARGIN;
  doc.font("Helvetica-Bold").fontSize(NOTE).fillColor(MUTED);
  columns.forEach((column, index) => {
    const width = cellWidths[index] ?? 0;
    doc.text(pdfText({ text: column.header }), x, top, { width: width - GAP });
    x += width;
  });
  const below = top + doc.currentLineHeight() + 3;
  doc
    .moveTo(MARGIN, below)
    .lineTo(MARGIN + contentWidth({ doc }), below)
    .strokeColor(RULE)
    .stroke();
  doc.x = MARGIN;
  doc.y = below + 4;
}

function rowHeight({ doc, columns, row }: Doc & { columns: TableColumn[]; row: TableRow }) {
  const cellWidths = widths({ doc, columns });
  doc.font("Helvetica").fontSize(BODY);
  const cells = row.cells.map((cell, index) =>
    doc.heightOfString(pdfText({ text: cell }) || " ", { width: (cellWidths[index] ?? 0) - GAP }),
  );
  doc.fontSize(NOTE);
  const notes = row.notes.reduce(
    (sum, note) =>
      sum + doc.heightOfString(pdfText({ text: note }), { width: contentWidth({ doc }) }),
    0,
  );
  return Math.max(...cells, 0) + notes + 6;
}

function drawRow({ doc, columns, row }: Doc & { columns: TableColumn[]; row: TableRow }) {
  const cellWidths = widths({ doc, columns });
  const top = doc.y;
  let x = MARGIN;
  let bottom = top;
  doc.font("Helvetica").fontSize(BODY).fillColor("black");
  row.cells.forEach((cell, index) => {
    const width = cellWidths[index] ?? 0;
    doc.text(pdfText({ text: cell }), x, top, { width: width - GAP });
    bottom = Math.max(bottom, doc.y);
    x += width;
  });
  doc.font("Helvetica").fontSize(NOTE).fillColor(MUTED);
  doc.y = bottom;
  for (const note of row.notes) {
    doc.text(pdfText({ text: note }), MARGIN, doc.y, { width: contentWidth({ doc }) });
  }
  const below = doc.y + 3;
  doc
    .moveTo(MARGIN, below)
    .lineTo(MARGIN + contentWidth({ doc }), below)
    .strokeColor(RULE)
    .stroke();
  doc.x = MARGIN;
  doc.y = below + 3;
}

/** A table that repeats its header on every page it runs onto; a row never splits. */
export function drawTable({ doc, columns, rows }: TableInput) {
  ensureSpace({ doc, height: 40 });
  drawHeader({ doc, columns });
  for (const row of rows) {
    if (ensureSpace({ doc, height: rowHeight({ doc, columns, row }) })) {
      drawHeader({ doc, columns });
    }
    drawRow({ doc, columns, row });
  }
  doc.fillColor("black");
}
