import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "../../lib/cn";

export const bottomNavItemVariants = cva(
  "relative flex h-appbar min-w-0 flex-col items-center justify-center gap-0.5 px-1 text-caption font-medium outline-none transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      active: {
        true: "text-primary",
        false: "text-fg-muted hover:text-fg",
      },
    },
    defaultVariants: { active: false },
  },
);

export type BottomNavProps = ComponentProps<"nav">;

/**
 * The staff app's tab bar on phones (below 768px): a few destinations and More, fixed to the
 * bottom edge above the safe-area inset. Hidden from tablet up, where the sidebar takes over.
 * Each tab is `h-appbar` tall, so the layout leaves that much room (plus the inset) under its content.
 */
export function BottomNav({ className, children, style, ...props }: BottomNavProps) {
  return (
    <nav
      data-slot="bottom-nav"
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t bg-background md:hidden print:hidden",
        className,
      )}
      style={{ paddingBottom: "env(safe-area-inset-bottom)", ...style }}
      {...props}
    >
      <ul className="grid auto-cols-fr grid-flow-col">{children}</ul>
    </nav>
  );
}

export type BottomNavItemProps = ComponentProps<"button"> &
  VariantProps<typeof bottomNavItemVariants> & {
    /** The child is the app's own link: it gets the classes, the icon and the label. */
    asChild?: boolean;
    icon: ReactNode;
    label: string;
    /** A count or dot over the icon, e.g. tasks due now. */
    badge?: ReactNode;
  };

/**
 * One tab: icon over a short sans label, taller than the 44px touch target. The active one is marked
 * `aria-current="page"`; a button (More) passes `aria-expanded` itself.
 */
export function BottomNavItem(props: BottomNavItemProps) {
  const {
    asChild = false,
    active = false,
    icon,
    label,
    badge,
    className,
    children,
    ...rest
  } = props;
  const Comp = asChild ? Slot.Root : "button";
  return (
    <li className="min-w-0">
      <Comp
        data-slot="bottom-nav-item"
        aria-current={active ? "page" : undefined}
        className={cn(bottomNavItemVariants({ active }), "w-full", className)}
        {...(asChild ? {} : { type: "button" as const })}
        {...rest}
      >
        {asChild ? <Slot.Slottable>{children}</Slot.Slottable> : null}
        <span className="relative">
          {icon}
          {badge ? <span className="absolute -top-1.5 left-3">{badge}</span> : null}
        </span>
        <span className="max-w-full truncate">{label}</span>
      </Comp>
    </li>
  );
}
