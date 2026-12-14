import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";

/**
 * The one frame every text-like control shares (Input, Textarea, Select and Combobox triggers,
 * the date picker trigger, inputs with add-ons): control border, 8px radius, control height
 * (taller on phones), subtle placeholder, one focus outline, danger border when invalid.
 */
export const inputFrame = cva(
  "w-full min-w-0 rounded-md border border-control bg-background text-body-sm text-fg transition-colors placeholder:text-fg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-45 aria-invalid:border-danger",
  {
    variants: {
      /** `single` is one line at control height; `multi` grows (textarea). */
      lines: {
        single: "flex h-touch items-center px-3 md:h-control",
        multi: "flex min-h-20 px-3 py-2",
      },
    },
    defaultVariants: { lines: "single" },
  },
);

/**
 * The same frame on a wrapper that holds an icon or add-on beside a bare `<input>` (email, phone,
 * website, time): the wrapper carries border and focus, the input inside is transparent.
 */
export const inputGroupFrame = cn(
  inputFrame(),
  "gap-2 focus-visible:outline-0 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-45 has-[input[aria-invalid=true]]:border-danger",
);

/** Classes for the bare `<input>` inside an `inputGroupFrame` wrapper. */
export const inputGroupField =
  "w-full min-w-0 bg-transparent text-body-sm outline-none placeholder:text-fg-subtle";

export type InputFrameVariants = VariantProps<typeof inputFrame>;

export type InputProps = ComponentProps<"input">;

export function Input({ className, type, ...props }: InputProps) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        inputFrame(),
        "file:border-0 file:bg-transparent file:text-body-sm file:font-medium",
        className,
      )}
      {...props}
    />
  );
}
