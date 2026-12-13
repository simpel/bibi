"use client";

import { Button } from "@bibi/ui";
import { PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import {
  CreateReservationSheet,
  type CreateReservationSheetProps,
} from "./create-reservation-sheet";

export type CreateReservationButtonProps = Omit<
  CreateReservationSheetProps,
  "open" | "onOpenChange"
> & {
  /** Start with the sheet open (the create menu's link). */
  defaultOpen?: boolean;
};

/** Create reservation: opens the booking sheet for the room and day on screen. */
export function CreateReservationButton({
  defaultOpen = false,
  ...props
}: CreateReservationButtonProps) {
  const t = useTranslations("reservation");
  const [open, setOpen] = useState(defaultOpen);
  return (
    <>
      {/* Phones: an icon beside the day's totals; wider screens: the labelled button. */}
      <Button
        size="icon"
        className="size-10 md:hidden"
        aria-label={t("create.title")}
        onClick={() => setOpen(true)}
      >
        <PlusIcon className="size-5" />
      </Button>
      <Button className="h-12 px-5 text-base max-md:hidden" onClick={() => setOpen(true)}>
        <PlusIcon />
        {t("create.title")}
      </Button>
      <CreateReservationSheet {...props} open={open} onOpenChange={setOpen} />
    </>
  );
}
