// The accent replaces the primary colour on a public page only (ADR 0119, 0124). Core refuses an
// accent under 4.5:1 against white, so white text on it always reads.
export const PUBLIC_BRANDED =
  "[--primary:var(--brand)] [--primary-foreground:white] [--ring:var(--brand)] dark:[--ring:var(--brand)]";

// A public page carries the venue's look, not Bibi's: plain white, light always, plain sans-serif
// headings. The venue's accent is the only colour.
export const PUBLIC_PLAIN =
  "[color-scheme:light] [--background:white] [--foreground:oklch(0.2_0_0)] [--card:white] [--popover:white] [--muted:oklch(0.97_0_0)] [--muted-foreground:oklch(0.45_0_0)] [--accent:oklch(0.97_0_0)] [--accent-foreground:oklch(0.2_0_0)] [--border:oklch(0.91_0_0)] [--input:oklch(0.87_0_0)] [&_h1]:font-sans [&_h2]:font-sans [&_h3]:font-sans";
