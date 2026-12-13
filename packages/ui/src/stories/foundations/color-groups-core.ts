import type { ColorGroup } from "./color-types";

/** The design system's roles. Components read these, never a scale step. */
export const CORE_COLOR_GROUPS: ColorGroup[] = [
  {
    title: "Surfaces",
    description: "Page and table background is bg. Nothing is tinted behind a table.",
    tokens: [
      {
        name: "bg",
        variable: "bg",
        fgVariable: "fg",
        role: "Page, tables, cards",
        description: "Default surface. Pair with fg.",
      },
      {
        name: "bg-subtle",
        variable: "bg-subtle",
        fgVariable: "fg",
        role: "Sidebar, hovered row",
        description: "A step off the page. Pair with fg.",
      },
      {
        name: "bg-muted",
        variable: "bg-muted",
        fgVariable: "fg",
        role: "Quiet fills, skeletons",
        description: "Secondary buttons, chips, loading shapes. Pair with fg.",
      },
      {
        name: "bg-emphasis",
        variable: "bg-emphasis",
        fgVariable: "fg",
        role: "Neutral badge, hard hold",
        description: "The strongest neutral fill. Pair with fg.",
      },
    ],
  },
  {
    title: "Borders",
    description: "Content is set apart by hairlines, not shadows.",
    tokens: [
      {
        name: "border-subtle",
        variable: "border-subtle",
        role: "Cards, sections, dividers",
        description: "Decorative hairline. Sits on bg.",
      },
      {
        name: "border",
        variable: "border",
        role: "Badges, table rules",
        description: "Standard border. Sits on bg or bg-subtle.",
      },
      {
        name: "border-control",
        variable: "border-control",
        role: "Inputs, checkboxes",
        description: "Edge of a control. 3:1 against bg.",
      },
    ],
  },
  {
    title: "Text",
    description: "Three levels of text. Contrast holds in both themes.",
    tokens: [
      {
        name: "fg",
        variable: "fg",
        role: "Reading text",
        description: "Headings, body, table cells. Sits on bg and every bg-* fill.",
      },
      {
        name: "fg-muted",
        variable: "fg-muted",
        role: "Supporting text",
        description: "Help text, timestamps, captions. Sits on bg and bg-subtle.",
      },
      {
        name: "fg-subtle",
        variable: "fg-subtle",
        role: "Placeholders, disabled",
        description: "Below 4.5:1, so never for text a person must read.",
      },
    ],
  },
  {
    title: "Interactive (blue)",
    description: "Blue means you can act. Nothing that is not an action is blue.",
    tokens: [
      {
        name: "primary",
        variable: "primary",
        fgVariable: "primary-foreground",
        role: "The one primary button",
        description: "The design system's accent. Pair with primary-foreground.",
      },
      {
        name: "accent-hover",
        variable: "accent-hover",
        fgVariable: "primary-foreground",
        role: "Primary on hover",
        description: "One step darker than primary.",
      },
      {
        name: "accent-subtle",
        variable: "accent-subtle",
        fgVariable: "accent-fg",
        role: "Selected row or item",
        description: "Pair with accent-fg.",
      },
      {
        name: "accent-fg",
        variable: "accent-fg",
        role: "Links, current tab",
        description: "Text in the interactive hue. Sits on bg or accent-subtle.",
      },
      {
        name: "focus",
        variable: "focus",
        role: "Focus outline",
        description: "2px outline with a 2px offset on every focusable element.",
      },
    ],
  },
  {
    title: "Status",
    description: "A pale pill with dark text and always a word. Solid fills are rare.",
    tokens: [
      {
        name: "success-subtle",
        variable: "success-subtle",
        fgVariable: "success-fg",
        role: "Paid, done",
        description: "Pair with success-fg. Solid: success with success-foreground.",
      },
      {
        name: "attention-subtle",
        variable: "attention-subtle",
        fgVariable: "attention-fg",
        role: "Soft hold, needs action",
        description: "Pair with attention-fg. Solid: attention with on-attention.",
      },
      {
        name: "attention-edge",
        variable: "attention-edge",
        role: "Edge of a soft hold",
        description: "Dashed edge around an attention fill.",
      },
      {
        name: "danger-subtle",
        variable: "danger-subtle",
        fgVariable: "danger-fg",
        role: "Overdue, failed, blocked",
        description: "Pair with danger-fg. Solid: danger with destructive-foreground.",
      },
    ],
  },
];
