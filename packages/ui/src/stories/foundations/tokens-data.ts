export const CORE_COLORS = [
  { name: "background", fg: "foreground", label: "Page (bg)" },
  { name: "subtle", fg: "foreground", label: "Subtle (bg-subtle)" },
  { name: "muted", fg: "muted-foreground", label: "Muted (bg-muted)" },
  { name: "primary", fg: "primary-foreground", label: "Primary" },
  { name: "accent-subtle", fg: "accent-fg", label: "Accent subtle" },
  { name: "success-subtle", fg: "success-fg", label: "Success" },
  { name: "attention-subtle", fg: "attention-fg", label: "Attention" },
  { name: "danger-subtle", fg: "danger-fg", label: "Danger" },
] as const;

export const RADIUS_TOKENS = [
  { name: "sm", label: "4px", className: "rounded-sm" },
  { name: "control", label: "8px", className: "rounded-control" },
  { name: "surface", label: "12px", className: "rounded-surface" },
] as const;

export const SHADOW_TOKENS = [
  { name: "sm", label: "None", className: "shadow-sm" },
  { name: "popover", label: "Floating", className: "shadow-popover" },
] as const;

export const PURPOSE_CARDS = [
  {
    label: "Page title",
    sample: "Autumn planning day",
    sampleClass: "font-serif font-normal text-title text-foreground",
    text: "Source Serif 4, 400. The page's one h1.",
  },
  {
    label: "Headings and body",
    sample: "Rooms and setup",
    sampleClass: "text-heading text-foreground",
    text: "Schibsted Grotesk. Headings at 600, text at 400.",
  },
  {
    label: "Label",
    sample: "Guests",
    sampleClass: "font-wide text-label uppercase text-muted-foreground",
    text: "Archivo Expanded. Fact labels and table headers.",
  },
  {
    label: "Key figure",
    sample: "184 500 kr",
    sampleClass: "font-wide text-figure tabular-nums text-foreground",
    text: "Archivo Expanded with tabular figures. Totals, times, counts.",
  },
] as const;
