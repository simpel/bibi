import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProgressRing } from "./progress-ring";

const meta = {
  title: "Components/ProgressRing",
  component: ProgressRing,
  args: { value: 5, total: 11, label: "5/11" },
} satisfies Meta<typeof ProgressRing>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The top bar's setup checklist: five of eleven steps done. */
export const Partly: Story = {};

/** Nothing done yet. */
export const Empty: Story = { args: { value: 0, label: "0/11" } };

/** Larger, as in a panel header. */
export const Medium: Story = { args: { size: "md", value: 9, label: "9/11" } };
