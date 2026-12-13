import type { ComponentProps, CSSProperties } from "react";
import { cn } from "../../lib/cn";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "../sheet/sheet";
import { SIDEBAR_WIDTH_MOBILE } from "./sidebar-context";

export type SidebarSide = "left" | "right";
export type SidebarMobileSide = SidebarSide | "bottom";
export type SidebarVariant = "sidebar" | "floating" | "inset";
export type SidebarCollapsible = "offcanvas" | "icon" | "none";

export type SidebarStaticProps = ComponentProps<"div">;

export function SidebarStatic({ className, children, ...props }: SidebarStaticProps) {
  return (
    <div
      data-slot="sidebar"
      className={cn(
        "flex h-full w-(--sidebar-width) flex-col bg-sidebar text-sidebar-foreground",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export type SidebarMobileProps = ComponentProps<"div"> & {
  side: SidebarMobileSide;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
};

export function SidebarMobile({
  side,
  open,
  onOpenChange,
  title,
  description,
  children,
}: SidebarMobileProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        data-sidebar="sidebar"
        data-slot="sidebar"
        data-mobile="true"
        className={cn(
          "bg-sidebar p-0 text-sidebar-foreground [&>button]:hidden",
          side === "bottom"
            ? "max-h-[85dvh] rounded-t-xl pb-[env(safe-area-inset-bottom)]"
            : "w-(--sidebar-width)",
        )}
        style={{ "--sidebar-width": SIDEBAR_WIDTH_MOBILE } as CSSProperties}
        side={side}
      >
        <SheetHeader className="sr-only">
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>{description}</SheetDescription>
        </SheetHeader>
        <div
          className={cn(
            "flex w-full flex-col",
            // A bottom sheet is as tall as its content (up to its cap) and scrolls as a whole.
            side === "bottom"
              ? "min-h-0 overflow-y-auto [&>[data-slot=sidebar-content]]:flex-none"
              : "h-full",
          )}
        >
          {children}
        </div>
      </SheetContent>
    </Sheet>
  );
}
