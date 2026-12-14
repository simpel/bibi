import { Label as LabelPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";

export type LabelProps = ComponentProps<typeof LabelPrimitive.Root> & {
  /** Appends the word "(required)" after the label; pass the translated word via `requiredText`. */
  required?: boolean;
  requiredText?: string;
};

export function Label({
  className,
  required,
  requiredText = "(required)",
  children,
  ...props
}: LabelProps) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "select-none text-body-sm font-semibold text-fg peer-disabled:cursor-not-allowed peer-disabled:opacity-45",
        className,
      )}
      {...props}
    >
      {children}
      {required ? <span className="ml-1 font-normal text-fg-muted">{requiredText}</span> : null}
    </LabelPrimitive.Root>
  );
}
