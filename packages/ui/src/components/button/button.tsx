import { cva, type VariantProps } from "class-variance-authority";
import { Loader2Icon } from "lucide-react";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";
import { Tooltip, TooltipContent, TooltipTrigger } from "../tooltip/tooltip";

export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md text-body-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        /** The one main action of a view. */
        primary: "bg-primary text-primary-foreground hover:bg-accent-hover",
        secondary: "border border-control bg-background text-fg hover:bg-subtle",
        ghost: "text-fg-muted hover:bg-subtle hover:text-fg",
        danger: "bg-danger text-primary-foreground hover:bg-danger/90",
        "danger-outline":
          "border border-control bg-background text-danger-fg hover:bg-danger-subtle",
        link: "text-accent-fg underline-offset-4 hover:underline",
        /** @deprecated Use `primary`. */
        default: "bg-primary text-primary-foreground hover:bg-accent-hover",
        /** @deprecated Use `danger`. */
        destructive: "bg-danger text-primary-foreground hover:bg-danger/90",
        /** @deprecated Use `secondary`. */
        outline: "border border-control bg-background text-fg hover:bg-subtle",
        /** @deprecated Use `secondary` with the provider's logo inside. */
        stripe: "border border-control bg-background text-fg hover:bg-subtle",
        /** @deprecated Use `secondary` with the provider's logo inside. */
        fortnox: "border border-control bg-background text-fg hover:bg-subtle",
      },
      /** Control height on desktop, touch height (44px) below `md`. */
      size: {
        md: "h-touch px-4 md:h-control",
        sm: "h-touch gap-1.5 px-3 md:h-8",
        icon: "size-touch md:size-control",
        "icon-sm": "size-touch md:size-8",
        "icon-xs": "size-touch md:size-6",
        /** @deprecated Use `md`. */
        default: "h-touch px-4 md:h-control",
        /** @deprecated Use `md`. */
        lg: "h-touch px-4 md:h-control",
        /** @deprecated Use `md`. */
        xl: "h-touch px-4 md:h-control",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    /**
     * The tooltip: what a click does now, e.g. "Follow" or "Stop following". An icon button
     * (`size="icon"`, `icon-sm`, `icon-xs`) shows its `aria-label` by default; pass a text for a button that shows an
     * icon with little else (a count), or `false` where another tooltip already covers it.
     */
    tooltip?: string | false;
    /**
     * Work started by this button is running (e.g. saving): the button is disabled and busy, and
     * its icon turns into a spinner. A button without an icon only disables.
     */
    pending?: boolean;
  };

/** While pending, hide the button's own icons, and the spinner too when there is no icon. */
const pendingClass =
  "[&>svg:not([data-spinner])]:hidden [&:not(:has(>svg:not([data-spinner])))>[data-spinner]]:hidden";

/**
 * A button. Every icon button has a tooltip saying what clicking it does (its `aria-label`),
 * shown on hover and keyboard focus; the browser's own `title` is dropped so it never shows twice.
 * A pending button shows a spinner in place of its icon.
 */
export function Button({
  className,
  variant,
  size,
  asChild = false,
  tooltip,
  pending = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  const label =
    tooltip === false
      ? undefined
      : (tooltip ?? (size?.startsWith("icon") ? props["aria-label"] : undefined));
  const { title: _title, ...withoutTitle } = props;
  const button = (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), pending && pendingClass, className)}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      data-pending={pending || undefined}
      {...(label ? withoutTitle : props)}
    >
      {pending && !asChild ? (
        <>
          <Loader2Icon data-spinner aria-hidden className="animate-spin" />
          {children}
        </>
      ) : (
        children
      )}
    </Comp>
  );
  if (!label) return button;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
