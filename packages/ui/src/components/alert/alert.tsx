import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";

/** A tinted inline notice: `-subtle` fill, `-fg` text, an icon; no border stripe. */
export const alertVariants = cva(
  "relative grid w-full grid-cols-[0_1fr] items-start gap-y-0.5 rounded-xl px-4 py-3 text-body-sm has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr] has-[>svg]:gap-x-3 [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:text-current",
  {
    variants: {
      tone: {
        neutral:
          "bg-subtle text-fg [&>[data-slot=alert-description]]:text-fg-muted [&>svg]:text-fg-muted",
        info: "bg-accent-subtle text-accent-fg [&>[data-slot=alert-description]]:text-current",
        success: "bg-success-subtle text-success-fg [&>[data-slot=alert-description]]:text-current",
        attention:
          "bg-attention-subtle text-attention-fg [&>[data-slot=alert-description]]:text-current",
        danger: "bg-danger-subtle text-danger-fg [&>[data-slot=alert-description]]:text-current",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

type AlertTone = NonNullable<VariantProps<typeof alertVariants>["tone"]>;

const LEGACY_TONE = { default: "neutral", destructive: "danger", warning: "attention" } as const;

export type AlertProps = ComponentProps<"div"> &
  VariantProps<typeof alertVariants> & {
    /** @deprecated Use `tone`: default is neutral, destructive is danger, warning is attention. */
    variant?: keyof typeof LEGACY_TONE | null;
  };

export function Alert({ className, tone, variant, ...props }: AlertProps) {
  const resolved: AlertTone | undefined = tone ?? (variant ? LEGACY_TONE[variant] : undefined);
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ tone: resolved }), className)}
      {...props}
    />
  );
}

export function AlertTitle({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn("col-start-2 line-clamp-1 min-h-4 font-medium", className)}
      {...props}
    />
  );
}

export function AlertDescription({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "col-start-2 grid justify-items-start gap-1 text-body-sm text-muted-foreground [&_p]:leading-relaxed",
        className,
      )}
      {...props}
    />
  );
}
