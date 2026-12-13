/**
 * Design-system values for email. Mail cannot use CSS variables, so the light-theme hex values are
 * copied here once from `design-system/bibi/project/tokens.json`. This is the only place in
 * `@bibi/mail` that holds them; templates import from here.
 */
export const MAIL_COLORS = {
  /** `bg` (gray-1): page canvas. */
  bg: "#fcfdfd",
  /** `bg-subtle` (gray-2): code block surface. */
  bgSubtle: "#f9f9fa",
  /** `fg` (gray-12): headings and body text. */
  fg: "#252729",
  /** `fg-muted` (gray-11): secondary text, labels, footer. */
  fgMuted: "#53575b",
  /** `border-subtle` (gray-6): hairline dividers. */
  borderSubtle: "#d4d6d9",
  /** `primary` (blue-9): button fill and links. */
  primary: "#0169cd",
  /** `primary-foreground`: text on the primary button. */
  primaryForeground: "#ffffff",
} as const;

/** Single quotes inside, so it can sit in a double-quoted style attribute. Page titles only: Source Serif 4 where installed, else Georgia. */
export const MAIL_FONT_HEADING = "'Source Serif 4', Georgia, 'Times New Roman', serif";

/** Body and UI text: Schibsted Grotesk where installed, else the system sans-serif. */
export const MAIL_FONT_BODY =
  "'Schibsted Grotesk', -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";
