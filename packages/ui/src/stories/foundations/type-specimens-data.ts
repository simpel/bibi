export type TypeSpecimen = {
  role: string;
  tokenClass: string;
  font: string;
  size: string;
  sample: string;
  meta: string;
};

export const SPECIMENS: TypeSpecimen[] = [
  {
    role: "text-display",
    tokenClass: "font-serif font-normal text-display text-foreground",
    font: "Source Serif 4, 400",
    size: "52px / 54px",
    sample: "Rooms, food and staff in one order",
    meta: "Marketing hero only. 36px on phones.",
  },
  {
    role: "text-title",
    tokenClass: "font-serif font-normal text-title text-foreground",
    font: "Source Serif 4, 400",
    size: "32px / 35px",
    sample: "Autumn planning day",
    meta: "The page's one h1. 28px on phones.",
  },
  {
    role: "text-heading",
    tokenClass: "text-heading text-foreground",
    font: "Schibsted Grotesk, 600",
    size: "20px / 28px",
    sample: "Rooms and setup",
    meta: "Section headings (h2).",
  },
  {
    role: "text-subheading",
    tokenClass: "text-subheading text-foreground",
    font: "Schibsted Grotesk, 600",
    size: "16px / 24px",
    sample: "Lunch for 24 guests",
    meta: "Group headings (h3), card titles.",
  },
  {
    role: "text-body-lg",
    tokenClass: "text-body-lg text-foreground",
    font: "Schibsted Grotesk, 400",
    size: "18px / 28px",
    sample: "Pay for your booking with Swish or card.",
    meta: "Intros on public and marketing pages.",
  },
  {
    role: "text-body",
    tokenClass: "text-body text-foreground",
    font: "Schibsted Grotesk, 400",
    size: "16px / 24px",
    sample: "The room is set for 24 guests at 08:30. Coffee is served in the foyer.",
    meta: "Running text and every input, so iOS does not zoom.",
  },
  {
    role: "text-body-sm",
    tokenClass: "text-body-sm text-foreground",
    font: "Schibsted Grotesk, 400",
    size: "14px / 20px",
    sample: "Send quote to customer",
    meta: "Dense tables, desktop buttons, menu items.",
  },
  {
    role: "text-caption",
    tokenClass: "text-caption text-muted-foreground",
    font: "Schibsted Grotesk, 400",
    size: "13px / 18px",
    sample: "Edited yesterday at 17:42 by Anna Berg",
    meta: "Help text and the smallest running text.",
  },
  {
    role: "text-label",
    tokenClass: "font-wide text-label uppercase text-muted-foreground",
    font: "Archivo Expanded, 600",
    size: "11px / 16px, tracking 0.08em",
    sample: "Guests",
    meta: "Fact labels, table headers, run sheet headers. Uppercase.",
  },
  {
    role: "text-figure",
    tokenClass: "font-wide text-figure tabular-nums text-foreground",
    font: "Archivo Expanded, 600",
    size: "28px / 32px",
    sample: "184 500 kr",
    meta: "Key figures: guests, times, totals.",
  },
  {
    role: "text-figure-lg",
    tokenClass: "font-wide text-figure-lg tabular-nums text-foreground",
    font: "Archivo Expanded, 600",
    size: "44px / 48px",
    sample: "24 guests",
    meta: "One hero figure per view.",
  },
  {
    role: "tabular-nums",
    tokenClass: "text-body-sm tabular-nums text-foreground",
    font: "Schibsted Grotesk, tabular figures",
    size: "14px / 20px",
    sample: "08:30 – 09:15 · Registration and coffee",
    meta: "Wherever numbers line up: tables, times, totals.",
  },
];
