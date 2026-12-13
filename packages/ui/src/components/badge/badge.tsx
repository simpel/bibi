import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";

/** The one pill for statuses, counts and tags: always `rounded-full`, a pale tint per tone. */
export const badgeVariants = cva(
  "inline-flex h-6 w-fit max-w-full shrink-0 items-center justify-center gap-1.5 overflow-hidden whitespace-nowrap rounded-full border border-transparent px-2.5 text-caption font-medium tabular-nums outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus [&>svg]:pointer-events-none [&>svg]:size-3 [&>svg]:shrink-0",
  {
    variants: {
      tone: { neutral: "", info: "", success: "", attention: "", danger: "" },
      emphasis: { subtle: "", solid: "", outline: "border-border bg-transparent text-fg" },
    },
    compoundVariants: [
      { tone: "neutral", emphasis: "subtle", className: "bg-muted text-fg" },
      { tone: "info", emphasis: "subtle", className: "bg-accent-subtle text-accent-fg" },
      { tone: "success", emphasis: "subtle", className: "bg-success-subtle text-success-fg" },
      { tone: "attention", emphasis: "subtle", className: "bg-attention-subtle text-attention-fg" },
      { tone: "danger", emphasis: "subtle", className: "bg-danger-subtle text-danger-fg" },
      { tone: "neutral", emphasis: "solid", className: "bg-fg text-background" },
      { tone: "info", emphasis: "solid", className: "bg-primary text-primary-foreground" },
      { tone: "success", emphasis: "solid", className: "bg-success text-success-foreground" },
      { tone: "attention", emphasis: "solid", className: "bg-attention text-on-attention" },
      { tone: "danger", emphasis: "solid", className: "bg-danger text-destructive-foreground" },
    ],
    defaultVariants: { tone: "neutral", emphasis: "subtle" },
  },
);

type LegacyVariant = "default" | "secondary" | "outline" | "destructive" | "success" | "warning";
type Tone = NonNullable<VariantProps<typeof badgeVariants>["tone"]>;
type Emphasis = NonNullable<VariantProps<typeof badgeVariants>["emphasis"]>;

const LEGACY: Record<LegacyVariant, { tone: Tone; emphasis: Emphasis }> = {
  default: { tone: "neutral", emphasis: "subtle" },
  secondary: { tone: "neutral", emphasis: "subtle" },
  outline: { tone: "neutral", emphasis: "outline" },
  destructive: { tone: "danger", emphasis: "subtle" },
  success: { tone: "success", emphasis: "subtle" },
  warning: { tone: "attention", emphasis: "subtle" },
};

/** Category colours (legacy `hue`) become an outline badge with a dot in the chart colour. */
const HUE_DOT = {
  1: "var(--chart-1)",
  2: "var(--chart-2)",
  3: "var(--chart-3)",
  4: "var(--chart-4)",
  5: "var(--chart-5)",
} as const;

export type BadgeProps = Omit<ComponentProps<"span">, "color"> &
  VariantProps<typeof badgeVariants> & {
    asChild?: boolean;
    /**
     * A leading dot. `true` uses the text colour; a string is any CSS colour or variable
     * (an organisation's colour). A dot without an explicit `emphasis` makes the badge an outline.
     */
    dot?: boolean | string;
    /** @deprecated Use `tone` and `emphasis`. Renders the new look. */
    variant?: LegacyVariant | null;
    /** @deprecated A category colour is an outline badge with `dot`. */
    hue?: "none" | 1 | 2 | 3 | 4 | 5 | null;
  };

export function Badge({
  className,
  tone,
  emphasis,
  variant,
  hue,
  dot,
  asChild = false,
  children,
  ...props
}: BadgeProps) {
  const Comp = asChild ? Slot.Root : "span";
  const legacy = variant ? LEGACY[variant] : undefined;
  const hueDot = hue && hue !== "none" ? HUE_DOT[hue] : undefined;
  const dotColour = dot ?? hueDot;
  const resolvedEmphasis = emphasis ?? (dotColour || hueDot ? "outline" : legacy?.emphasis);
  const classes = cn(
    badgeVariants({ tone: tone ?? legacy?.tone, emphasis: resolvedEmphasis }),
    className,
  );
  if (asChild)
    return (
      <Comp data-slot="badge" className={classes} {...props}>
        {children}
      </Comp>
    );
  return (
    <Comp data-slot="badge" className={classes} {...props}>
      {dotColour ? (
        <span
          aria-hidden
          data-slot="badge-dot"
          className="size-2 shrink-0 rounded-full bg-current"
          style={typeof dotColour === "string" ? { backgroundColor: dotColour } : undefined}
        />
      ) : null}
      {children}
    </Comp>
  );
}
