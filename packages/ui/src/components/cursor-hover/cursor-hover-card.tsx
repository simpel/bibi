"use client";

import { type ComponentProps, type ReactNode, useState } from "react";
import { cn } from "../../lib/cn";
import type { CardSurface } from "../booking-tone/booking-tone";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "../hover-card/hover-card";

export type CursorHoverCardProps = {
  children: ReactNode;
  content: ReactNode;
  disabled?: boolean;
  asChild?: boolean;
  className?: string;
  side?: ComponentProps<typeof HoverCardContent>["side"];
  align?: ComponentProps<typeof HoverCardContent>["align"];
  sideOffset?: number;
  /**
   * @deprecated A floating card keeps its own surface; following, done and attention are said by
   * the content's badges. Accepted and ignored.
   */
  surface?: CardSurface | undefined;
};

/**
 * A floating card that reveals details on hover, anchored with viewport collision clamping.
 * Allows smooth mouse transition into the card so action buttons (pin, visit) can be clicked.
 */
export function CursorHoverCard({
  children,
  content,
  disabled,
  asChild = true,
  className,
  side = "top",
  align = "center",
  sideOffset = 8,
}: CursorHoverCardProps) {
  const [open, setOpen] = useState(false);

  if (disabled || !content) return <>{children}</>;

  return (
    <HoverCard open={open} onOpenChange={setOpen} openDelay={150} closeDelay={120}>
      <HoverCardTrigger
        asChild={asChild}
        onPointerUp={(event) => {
          if (event.pointerType !== "mouse") setOpen(true);
        }}
        onClick={(event) => {
          const touch =
            "pointerType" in event.nativeEvent && event.nativeEvent.pointerType === "touch";
          if (!touch) setOpen(false);
        }}
      >
        {children}
      </HoverCardTrigger>
      <HoverCardContent
        side={side}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={16}
        avoidCollisions={true}
        className={cn(
          "max-h-[var(--radix-hover-card-content-available-height)] w-[23.5rem] max-w-[calc(100vw-2rem)] overflow-y-auto overscroll-contain rounded-xl border border-border bg-popover p-3.5 text-popover-foreground shadow-popover",
          className,
        )}
      >
        {content}
      </HoverCardContent>
    </HoverCard>
  );
}
