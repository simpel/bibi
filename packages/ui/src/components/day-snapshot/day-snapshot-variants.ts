import { cva } from "class-variance-authority";

export const daySnapshotBlockVariants = cva(
  "absolute h-5 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap rounded-sm px-1 text-xs leading-5",
  {
    variants: {
      tone: {
        /** Another booking's hard hold: a quiet grey fill, so this booking's lines stand out. */
        hard: "bg-emphasis text-fg-muted",
        /** Another booking's soft hold: the one place a dashed edge stays (attention edge). */
        soft: "border border-dashed border-attention-edge bg-attention-subtle text-attention-fg",
        /** This booking's draft line: the current selection. */
        draft: "border border-primary bg-accent-subtle text-fg",
        /** This booking's draft line where it clashes. */
        clash: "border border-danger bg-danger-subtle text-danger-fg",
        /** This order's saved line (the order page): the current selection. */
        own: "border border-primary bg-accent-subtle text-fg",
        /** A line that should have a time and has none: an alert icon and words, never stripes. */
        missing:
          "inline-flex items-center justify-center gap-1 border border-attention-edge bg-attention-subtle text-attention-fg [&>svg]:size-3 [&>svg]:shrink-0",
      },
    },
    defaultVariants: { tone: "draft" },
  },
);
