import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import type { PinnedBooking } from "../availability-calendar/pins-context";
import type { CardSurface } from "../booking-tone/booking-tone";
import { OrderDayCard, type OrderDayCardProps } from "./order-day-card";

const booking: PinnedBooking = {
  id: "order_1042:2026-11-16",
  orderId: "order_1042",
  name: "HR offsite",
  type: "",
  place: "Älvrummet",
  assetId: "order_1042:2026-11-16",
  assetName: "Älvrummet",
  date: "2026-11-16",
  start: "09:00",
  end: "16:30",
  setupMinutes: 0,
  teardownMinutes: 0,
  state: {
    name: "Confirmed",
    color: "var(--chart-1)",
    ink: "var(--primary-foreground)",
    hold: "hard",
  },
  quantity: 1,
  order: "1042",
  reference: "1042",
  customer: "Alder Motors",
  headcount: 48,
};

const facts = [
  { key: "assignee", label: "Assigned to", value: "Johan Ek" },
  { key: "total", label: "Total excl. VAT", value: "48 200,00 kr" },
  { key: "issues", label: "Issues", value: "1", tone: "warning" as const },
];

/** The card with its own expand state, as on My work. */
function Card(props: Omit<OrderDayCardProps, "expanded" | "onToggle">) {
  const [expanded, setExpanded] = useState(false);
  return <OrderDayCard {...props} expanded={expanded} onToggle={() => setExpanded(!expanded)} />;
}

const meta = {
  title: "Components/OrderDayCard",
  component: Card,
  args: {
    booking,
    href: "/orders/1042",
    date: "Day 2 of 3",
    subtitle: "Alder Motors · Your responsibility",
    facts,
  },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Confirmed: Story = {};

/** Something needs fixing: the one amber attention badge in the header, beside the status. */
export const Warning: Story = {
  args: {
    booking: {
      ...booking,
      issues: [{ key: "run-sheet", level: "warning", label: "Kitchen order changed" }],
    },
  },
};

/** Something blocks it: a red badge in the header. */
export const Blocked: Story = {
  args: {
    booking: {
      ...booking,
      issues: [{ key: "clash", level: "error", label: "Room blocked by #1049" }],
    },
  },
};

const soft: PinnedBooking = {
  ...booking,
  state: { ...booking.state, name: "Prebooked", hold: "soft" },
};

const SURFACES: { name: string; surface: CardSurface; tentative?: boolean }[] = [
  { name: "plain", surface: {} },
  { name: "preliminary", surface: {}, tentative: true },
  { name: "following", surface: { following: true } },
  { name: "preliminary + following", surface: { following: true }, tentative: true },
  { name: "done", surface: { done: true } },
  {
    name: "preliminary + following + done",
    surface: { following: true, done: true },
    tentative: true,
  },
];

/**
 * Following has no fill, done has muted text; a preliminary hold is the one attention badge.
 * No dashed edge, ring or legend (spec: home, Tone).
 */
export const Surfaces: Story = {
  render: (args) => (
    <div className="grid gap-3">
      {SURFACES.map(({ name, surface, tentative }) => (
        <Card
          key={name}
          {...args}
          booking={tentative ? soft : booking}
          surface={surface}
          subtitle={`Alder Motors · ${name}`}
        />
      ))}
    </div>
  ),
};

/** Happening now: a plain caption with a clock by the icons, no ring or pulse. */
export const Live: Story = { args: { live: "Now, until 16:00" } };

/** Several issues: still one attention badge (the blocking one); the rest are in its tooltip. */
export const ManyIssues: Story = {
  args: {
    booking: {
      ...booking,
      issues: [
        { key: "run-sheet", level: "warning", label: "Kitchen order changed" },
        { key: "clash", level: "error", label: "Room blocked by #1049" },
      ],
    },
  },
};
