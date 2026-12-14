export const SCALE_NAMES = ["gray", "blue", "green", "amber", "red"] as const;
export type ScaleName = (typeof SCALE_NAMES)[number];

export const SCALE_STEPS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

/** What a step is for. The same in every hue. */
export const STEP_GROUPS = [
  { steps: "1–2", use: "Backgrounds" },
  { steps: "3–5", use: "Tinted fills: normal, hover, active" },
  { steps: "6–8", use: "Borders: subtle, normal, hover" },
  { steps: "9–10", use: "Solid fills: normal, hover" },
  { steps: "11–12", use: "Text: muted, strong" },
] as const;

export const SCALE_NOTES: Record<ScaleName, string> = {
  gray: "Tinted neutral. Surfaces, borders and text.",
  blue: "The one interactive hue: primary button, links, focus, selection.",
  green: "Success: paid, done.",
  amber: "Attention: soft hold, needs action.",
  red: "Danger: overdue, failed, blocked.",
};
