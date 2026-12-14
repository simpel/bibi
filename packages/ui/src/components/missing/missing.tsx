import { CircleDashedIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "../../lib/cn";

/**
 * @deprecated The stripe pattern is gone: the mark is a dashed-circle icon. Kept as a flat
 * attention fill so existing imports keep compiling.
 */
export const MISSING_STRIPES = "bg-attention-subtle text-attention-fg";

/** The program's mark for something still to fill in: a dashed circle in the attention colour. */
export function MissingMark({ className }: { className?: string }) {
  return (
    <CircleDashedIcon
      aria-hidden
      data-slot="missing-mark"
      className={cn("size-3 shrink-0", className)}
    />
  );
}

export type MissingButtonProps = ComponentProps<"button"> & { children: ReactNode };

/** What is missing, in words, as an attention pill that opens the place to fill it in. */
export function MissingButton({ className, children, ...props }: MissingButtonProps) {
  return (
    <button
      type="button"
      data-slot="missing-button"
      className={cn(
        "inline-flex h-6 w-fit shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-attention-subtle px-2.5 text-caption font-medium text-attention-fg outline-none transition-colors hover:bg-attention-edge/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
        className,
      )}
      {...props}
    >
      <MissingMark />
      {children}
    </button>
  );
}

export type MissingFieldProps = {
  /** Set: the fields sit in an attention callout with this hint above them; unset: drawn as they are. */
  hint?: string | undefined;
  children: ReactNode;
  className?: string;
};

/** Groups form fields that still need a value, under an attention hint. */
export function MissingField({ hint, children, className }: MissingFieldProps) {
  if (!hint) return <div className={cn("grid gap-4", className)}>{children}</div>;
  return (
    <div
      data-slot="missing-field"
      className={cn("grid gap-3 rounded-xl bg-attention-subtle p-4", className)}
    >
      <p className="flex items-center gap-2 text-body-sm font-medium text-attention-fg">
        <MissingMark className="size-4" />
        {hint}
      </p>
      {children}
    </div>
  );
}
