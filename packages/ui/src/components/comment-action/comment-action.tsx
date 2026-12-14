"use client";

import { MessageCircleIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { AppLink } from "../app-link/app-link";
import { Button } from "../button/button";

export type CommentActionProps = {
  /** The accessible name and tooltip, e.g. "Comments (2, 1 new)". */
  label: string;
  /** How many comments there are; shown beside the icon when more than none. */
  count: number;
  /** The viewer has unread comments here: an ink dot on the icon (never red: red means danger). */
  unread?: boolean;
  /** Opens the comments elsewhere; else `onClick` opens them in place. */
  href?: string | undefined;
  onClick?: (() => void) | undefined;
  /**
   * `inline` (default): a small ghost button with the count, for rows and cards. `icon`: an
   * outline icon button without the count, beside other title-row buttons (the order header).
   */
  look?: "inline" | "icon";
  className?: string;
};

type ContentProps = Pick<CommentActionProps, "count" | "unread"> & { icon: boolean };

function Content({ count, unread, icon }: ContentProps): ReactNode {
  return (
    <>
      <span className="relative">
        <MessageCircleIcon aria-hidden className={icon ? "size-4" : "size-3.5"} />
        {unread ? (
          <span
            data-slot="comment-unread"
            className="absolute -top-1 -right-1 size-2 rounded-full bg-fg ring-2 ring-background"
          />
        ) : null}
      </span>
      {count > 0 && !icon ? <span className="text-caption tabular-nums">{count}</span> : null}
    </>
  );
}

/**
 * The comments of an order or a line (ADR 0115): an icon with the count (or, on a title row, an
 * outline icon button) and an ink dot for the viewer's unread ones. Inside a card that is a link it stops the click from opening the card.
 */
export function CommentAction({
  label,
  count,
  unread,
  href,
  onClick,
  look: shape = "inline",
  className,
}: CommentActionProps) {
  const icon = shape === "icon";
  const look = icon
    ? cn("shrink-0", className)
    : cn(
        "h-touch shrink-0 gap-1 px-1.5 text-fg-muted hover:bg-muted hover:text-fg md:h-7",
        unread && "text-fg",
        className,
      );
  const variant = icon ? "outline" : "ghost";
  const size = icon ? "icon" : "sm";
  if (href) {
    return (
      <Button
        asChild
        size={size}
        variant={variant}
        className={look}
        onClick={(event) => event.stopPropagation()}
        aria-label={label}
        tooltip={label}
      >
        <AppLink href={href} data-slot="comment-action">
          <Content count={count} unread={unread} icon={icon} />
        </AppLink>
      </Button>
    );
  }
  return (
    <Button
      type="button"
      size={size}
      variant={variant}
      className={look}
      data-slot="comment-action"
      onClick={(event) => {
        event.stopPropagation();
        onClick?.();
      }}
      aria-label={label}
      tooltip={label}
    >
      <Content count={count} unread={unread} icon={icon} />
    </Button>
  );
}
