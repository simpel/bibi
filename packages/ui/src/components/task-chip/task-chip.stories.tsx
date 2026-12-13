import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "../badge/badge";
import { TaskChip } from "./task-chip";

const meta = {
  title: "Components/TaskChip",
  component: TaskChip,
  args: { timeLabel: "Thu 14:00", title: "Site visit" },
  decorators: [
    (Story) => (
      <div className="max-w-xs font-sans">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TaskChip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = {};
/** Overdue: the time in red text, the chip stays unfilled. */
export const Overdue: Story = {
  args: { timeLabel: "Mon 09:00", title: "Confirm menu", overdue: true },
};
export const Done: Story = { args: { done: true } };
export const Linked: Story = { args: { href: "#" } };

/** On an order card, under its status badge (a dot in an outline badge): the two never look alike. */
export const OnOrderCard: Story = {
  render: (args) => (
    <div className="grid gap-2 rounded-xl border border-border-subtle bg-card p-3 text-body-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold">#1042 Board day</span>
        <Badge dot="var(--chart-5)">Confirmed</Badge>
      </div>
      <TaskChip {...args} href="#" />
    </div>
  ),
};
