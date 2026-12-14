"use client";

import { CalendarHoverDetails } from "../cursor-hover/cursor-hover-details";
import { AddSlot } from "./add-slot";
import { useCalendarLabels } from "./calendar-labels";
import { dotStyle } from "./calendar-marks";
import { CalendarSpan } from "./calendar-span";
import { percentIn, toMinutes } from "./calendar-time";
import type { AssetBooking, CalendarAsset, CalendarWindow } from "./calendar-types";
import { ClashCards } from "./clash-cards";
import { clashesOf, clashesWith, markBlocked } from "./clashes";
import { HourRules } from "./time-axis";

/** One sub-lane is 2.25rem; a row with a clash grows a lane per overlapping booking. */
export const LANE_REM = 2.25;

export type DayTrackProps = {
  asset: CalendarAsset;
  date: string;
  /** This asset's bookings on this day only. */
  bookings: readonly AssetBooking[];
  window: CalendarWindow;
  lane: Map<string, number>;
  /** Hour rules and point-to-add, once hours are wide enough to aim at. */
  withHours: boolean;
  selectedId?: string;
  onAdd?: (input: { asset: CalendarAsset; date: string; start: string; end: string }) => void;
  onOpen?: (booking: AssetBooking) => void;
};

/**
 * The state's dot (the organization's colour), who it is for, then the time once the block is
 * wide enough (measured, not guessed).
 */
function BlockLabel({ booking }: { booking: AssetBooking }) {
  const { clock } = useCalendarLabels();
  return (
    <span className="@container block size-full">
      <span className="flex h-full items-center gap-1.5 px-2 whitespace-nowrap @max-[4rem]:px-1 @max-[2.5rem]:invisible">
        <span
          aria-hidden
          className="size-2 shrink-0 rounded-full @max-[3rem]:hidden"
          style={dotStyle({ state: booking.state, audience: "internal" })}
        />
        <span className="truncate font-medium">{booking.customer ?? booking.name}</span>
        <span className="hidden tabular-nums @min-[11rem]:inline">
          {clock({ minutes: toMinutes({ time: booking.start }) })}–
          {clock({ minutes: toMinutes({ time: booking.end }) })}
        </span>
      </span>
    </span>
  );
}

/**
 * The stretch two lines on this asset share: a pale red ground behind the bookings.
 * It lets the pointer through. Red means clash and only that.
 */
function Clashes({ bookings, window }: Pick<DayTrackProps, "bookings" | "window">) {
  const labels = useCalendarLabels();
  return clashesOf({ lines: bookings }).map((clash) => {
    const { offset, size } = percentIn({ window, from: clash.from, to: clash.to });
    const label = labels.clash({
      from: labels.clock({ minutes: clash.from }),
      to: labels.clock({ minutes: clash.to }),
    });
    return (
      <span
        key={clash.from}
        role="img"
        aria-label={label}
        title={label}
        className="pointer-events-none absolute inset-y-0 z-[5] overflow-hidden rounded-md bg-danger-subtle"
        style={{ left: `${offset}%`, width: `${size}%` }}
      />
    );
  });
}

/** A booking's card; in a clash, every booking it shares time with stacked in one. */
function BookingCard({
  booking,
  bookings,
  onOpen,
  asset,
}: { booking: AssetBooking; asset: CalendarAsset } & Pick<DayTrackProps, "bookings" | "onOpen">) {
  const clashes = clashesWith({ line: booking, lines: bookings });
  const itemBooking = { ...booking, assetName: booking.assetName ?? asset.name };
  if (!clashes.length) {
    return (
      <CalendarHoverDetails
        booking={itemBooking}
        onOpen={onOpen ? () => onOpen(itemBooking) : undefined}
        detailed
      />
    );
  }
  const stretch = {
    from: Math.min(...clashes.map((clash) => clash.from)),
    to: Math.max(...clashes.map((clash) => clash.to)),
  };
  const all = [
    itemBooking,
    ...clashes.map((clash) => ({ ...clash.line, assetName: clash.line.assetName ?? asset.name })),
  ];
  return <ClashCards bookings={all} stretch={stretch} onOpen={onOpen} />;
}

type BookingsProps = Pick<
  DayTrackProps,
  "bookings" | "window" | "lane" | "selectedId" | "onOpen" | "withHours" | "asset"
>;

/**
 * Each booking in its sub-lane; the lane box lets the pointer through to the empty track. Zoomed
 * out to thin blocks, buffers are dropped: they would take the name's room.
 */
function Bookings({ bookings, window, lane, selectedId, onOpen, withHours, asset }: BookingsProps) {
  return bookings.map((booking) => (
    <div
      key={booking.id}
      className="pointer-events-none absolute inset-x-0 *:pointer-events-auto"
      style={{ top: `${(lane.get(booking.id) ?? 0) * LANE_REM + 0.375}rem`, height: "2rem" }}
    >
      <CalendarSpan
        line={withHours ? booking : { ...booking, setupMinutes: 0, teardownMinutes: 0 }}
        audience="internal"
        window={window}
        axis="x"
        bookingClassName="inset-y-0"
        bufferClassName="inset-y-2"
        selected={booking.id === selectedId}
        task={Boolean(booking.taskId)}
        card={<BookingCard booking={booking} bookings={bookings} onOpen={onOpen} asset={asset} />}
        // A clash card holds several bookings: a plain frame, its red header says the clash.
        cardSurface={clashesWith({ line: booking, lines: bookings }).length ? {} : undefined}
        onSelect={onOpen ? () => onOpen(booking) : undefined}
      >
        {() => <BlockLabel booking={booking} />}
      </CalendarSpan>
    </div>
  ));
}

/** One asset's day: its bookings across the open hours, clashes behind them. */
export function DayTrack({ asset, date, withHours, onAdd, ...rest }: DayTrackProps) {
  const props = { ...rest, bookings: markBlocked({ lines: rest.bookings }) };
  return (
    <>
      {withHours ? <HourRules window={props.window} /> : null}
      {onAdd ? (
        <AddSlot
          assetName={asset.name}
          lines={props.bookings}
          window={props.window}
          onAdd={(slot) => onAdd({ asset, date, ...slot })}
        />
      ) : null}
      <Bookings withHours={withHours} asset={asset} {...props} />
      <Clashes bookings={props.bookings} window={props.window} />
    </>
  );
}
