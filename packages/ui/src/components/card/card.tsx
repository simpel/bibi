import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";

export type CardProps = ComponentProps<"div">;

export function Card({ className, ...props }: CardProps) {
  return (
    <div
      data-slot="card"
      className={cn(
        "[--card-pad:1rem] rounded-xl border border-border-subtle bg-card text-card-foreground md:[--card-pad:1.25rem]",
        className,
      )}
      {...props}
    />
  );
}

/**
 * Title and description on the left; a `CardAction` sits on the right of the title row from
 * `md` up and under the description on smaller screens (the header rule in `CLAUDE.md`).
 */
export function CardHeader({ className, ...props }: CardProps) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "grid auto-rows-min items-start gap-1.5 p-(--card-pad) has-data-[slot=card-action]:grid-cols-[1fr_auto]",
        className,
      )}
      {...props}
    />
  );
}

/** The header's actions, usually `HeaderActions`. */
export function CardAction({ className, ...props }: CardProps) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        // Always on the title row: several actions fold into one menu first (`HeaderActions`).
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className,
      )}
      {...props}
    />
  );
}

export function CardTitle({ className, ...props }: ComponentProps<"h3">) {
  return <h3 data-slot="card-title" className={cn("text-heading text-fg", className)} {...props} />;
}

export function CardDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="card-description"
      className={cn("text-body-sm text-fg-muted", className)}
      {...props}
    />
  );
}

export function CardContent({ className, ...props }: CardProps) {
  return (
    <div data-slot="card-content" className={cn("p-(--card-pad) pt-0", className)} {...props} />
  );
}

export function CardFooter({ className, ...props }: CardProps) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center p-(--card-pad) pt-0", className)}
      {...props}
    />
  );
}
