"use client";

import { PinIcon, SquareArrowOutUpRightIcon } from "lucide-react";
import { cn } from "../../lib/cn";
import { AppLink } from "../app-link/app-link";
import { useOptionalCalendarLabels } from "../availability-calendar/calendar-labels";
import { type PinnedBooking, usePins } from "../availability-calendar/pins-context";
import { Button } from "../button/button";

export function PinAction({ booking, name }: { booking: PinnedBooking; name: string }) {
  const pins = usePins();
  const labels = useOptionalCalendarLabels();
  if (!pins) return null;
  const pinned = pins.isPinned({ id: booking.id });
  const label = labels
    ? pinned
      ? labels.unpin({ name })
      : labels.pin({ name })
    : pinned
      ? `Unpin ${name}`
      : `Pin ${name} to compare`;
  return (
    <Button
      size="icon"
      variant="ghost"
      className={cn(
        "size-touch shrink-0 text-fg-muted hover:text-fg md:size-7",
        pinned && "text-fg",
      )}
      onClick={(e) => {
        e.stopPropagation();
        pins.toggle({ booking });
      }}
      aria-pressed={pinned}
      aria-label={label}
    >
      <PinIcon aria-hidden className={cn("size-3.5", pinned && "fill-current")} />
    </Button>
  );
}

export function VisitAction({
  href,
  onOpen,
  title,
}: {
  href?: string;
  onOpen?: () => void;
  title?: string;
}) {
  const labels = useOptionalCalendarLabels();
  const label = title ? (labels ? labels.open({ order: title }) : `Open ${title}`) : "Open order";
  if (onOpen) {
    return (
      <Button
        size="icon"
        variant="ghost"
        className="size-touch shrink-0 text-fg-muted hover:text-fg md:size-7"
        onClick={(e) => {
          e.stopPropagation();
          onOpen();
        }}
        aria-label={label}
      >
        <SquareArrowOutUpRightIcon aria-hidden className="size-3.5" />
      </Button>
    );
  }
  if (href) {
    return (
      <Button
        asChild
        size="icon"
        variant="ghost"
        className="size-touch shrink-0 text-fg-muted hover:text-fg md:size-7"
        onClick={(e) => e.stopPropagation()}
        aria-label={label}
      >
        <AppLink href={href}>
          <SquareArrowOutUpRightIcon aria-hidden className="size-3.5" />
        </AppLink>
      </Button>
    );
  }
  return null;
}
