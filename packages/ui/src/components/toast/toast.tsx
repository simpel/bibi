import type { ComponentProps, CSSProperties } from "react";
import { Toaster as Sonner, toast as sonnerToast } from "sonner";

export const toast = sonnerToast;

export type ToasterProps = ComponentProps<typeof Sonner>;

/** Sonner toaster themed through design tokens: an inverse bar (`fg` fill, `bg` text). Mount once near the app root. */
export function Toaster({ ...props }: ToasterProps) {
  return (
    <Sonner
      className="toaster group"
      style={
        {
          "--normal-bg": "var(--fg)",
          "--normal-text": "var(--bg)",
          "--normal-border": "var(--fg)",
          "--border-radius": "var(--radius-surface)",
        } as CSSProperties
      }
      {...props}
    />
  );
}
