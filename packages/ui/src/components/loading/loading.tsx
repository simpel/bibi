import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";
import { Spinner } from "../spinner/spinner";

/** `icon` is as big as an icon in a button; the rest grow for a route or panel. */
export type LoadingSize = "icon" | "sm" | "md" | "lg" | "xl" | "2xl";

const SPINNER_SIZES = {
  icon: "size-4",
  sm: "size-5",
  md: "size-6",
  lg: "size-7",
  xl: "size-9",
  "2xl": "size-12",
} satisfies Record<LoadingSize, string>;

export type LoadingProps = Omit<ComponentProps<"span">, "children"> & {
  /** Accessible name; the caller passes a localized one. */
  label: string;
  size?: LoadingSize;
};

/** The route-level loading indicator: a quiet spinner that follows the text colour. */
export function Loading({ label, size = "lg", className, ...props }: LoadingProps) {
  return (
    <span
      data-slot="loading"
      className={cn("inline-flex items-center justify-center text-fg-muted", className)}
      {...props}
    >
      <Spinner label={label} className={SPINNER_SIZES[size]} />
    </span>
  );
}
