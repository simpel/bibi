import { CalendarIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";
import { inputFrame } from "../input/input";

export type DatePickerTriggerProps = Omit<ComponentProps<"button">, "children"> & {
  /** The chosen date or span, written in the user's date format; empty shows the placeholder. */
  label: string;
  placeholder: string;
};

/** The one button every date and date range opens its calendar from. */
export function DatePickerTrigger({
  label,
  placeholder,
  className,
  ...props
}: DatePickerTriggerProps) {
  return (
    <button
      type="button"
      data-slot="date-picker-trigger"
      className={cn(
        inputFrame(),
        "justify-start gap-2 tabular-nums [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-fg-muted",
        !label && "text-fg-subtle",
        className,
      )}
      {...props}
    >
      <CalendarIcon aria-hidden />
      <span className="truncate">{label || placeholder}</span>
    </button>
  );
}
