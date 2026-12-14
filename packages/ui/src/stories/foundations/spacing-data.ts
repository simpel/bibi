export type SpacingStep = {
  step: string;
  px: number;
  rem: string;
  usage: string;
};

export const SPACING_STEPS: SpacingStep[] = [
  { step: "1", px: 4, rem: "0.25rem", usage: "Icon gaps, badge vertical padding" },
  { step: "2", px: 8, rem: "0.5rem", usage: "Button inline padding, chip gaps" },
  { step: "3", px: 12, rem: "0.75rem", usage: "Compact list rows, menu padding" },
  { step: "4", px: 16, rem: "1rem", usage: "Card padding, form field gaps, page gutter on phones" },
  { step: "6", px: 24, rem: "1.5rem", usage: "Dialog padding, gaps between groups" },
  { step: "8", px: 32, rem: "2rem", usage: "Between sections on phones" },
  { step: "12", px: 48, rem: "3rem", usage: "Between sections on desktop" },
  { step: "16", px: 64, rem: "4rem", usage: "Marketing sections" },
  { step: "24", px: 96, rem: "6rem", usage: "Marketing sections, wide screens" },
];

export type RadiusStep = {
  name: string;
  variable: string;
  className: string;
  calc: string;
  usage: string;
};

export const RADIUS_STEPS: RadiusStep[] = [
  {
    name: "rounded-sm",
    variable: "radius-sm",
    className: "rounded-sm",
    calc: "4px",
    usage: "Checkboxes, small tags",
  },
  {
    name: "rounded-control (rounded-md)",
    variable: "radius-control",
    className: "rounded-control",
    calc: "8px",
    usage: "Buttons, inputs, menu items, segmented controls",
  },
  {
    name: "rounded-surface (rounded-xl)",
    variable: "radius-surface",
    className: "rounded-surface",
    calc: "12px",
    usage: "Cards, sheets, popovers, screenshots",
  },
  {
    name: "rounded-full",
    variable: "rounded-full",
    className: "rounded-full",
    calc: "pill",
    usage: "Badges and counts only",
  },
];

export type ShadowStep = {
  name: string;
  variable: string;
  className: string;
  usage: string;
};

export const SHADOW_STEPS: ShadowStep[] = [
  {
    name: "shadow-xs, shadow-sm",
    variable: "shadow-sm",
    className: "shadow-sm",
    usage: "None. Cards and sections are flat and set apart by a border-subtle hairline.",
  },
  {
    name: "shadow-popover",
    variable: "shadow-popover",
    className: "shadow-popover",
    usage:
      "Floating layers only: popovers, menus, dialogs and sheets. shadow-md and shadow-lg use it too.",
  },
];

export type SizeStep = {
  className: string;
  value: string;
  usage: string;
};

export const SIZE_STEPS: SizeStep[] = [
  { className: "h-touch", value: "44px", usage: "Touch target under a coarse pointer" },
  { className: "h-control", value: "36px", usage: "Control height with a fine pointer" },
  { className: "h-appbar", value: "56px", usage: "Sticky top app bar" },
  { className: "max-w-content", value: "1240px", usage: "Where page content stops" },
  { className: "max-w-measure", value: "68ch", usage: "Running text" },
];
