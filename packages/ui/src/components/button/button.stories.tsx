import type { Meta, StoryObj } from "@storybook/react-vite";
import { SaveIcon } from "lucide-react";
import { Button } from "./button";

const meta = {
  title: "Components/Button",
  component: Button,
  args: { children: "Book room" },
  argTypes: {
    variant: {
      control: "select",
      options: ["primary", "secondary", "ghost", "danger", "danger-outline", "link"],
    },
    size: { control: "select", options: ["md", "sm", "icon", "icon-sm", "icon-xs"] },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};
export const Secondary: Story = { args: { variant: "secondary" } };
export const Ghost: Story = { args: { variant: "ghost" } };
export const Danger: Story = { args: { variant: "danger", children: "Cancel booking" } };
export const DangerOutline: Story = {
  args: { variant: "danger-outline", children: "Remove guest" },
};
export const Link: Story = { args: { variant: "link" } };
export const Small: Story = { args: { size: "sm" } };
export const IconSizes: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Button variant="secondary" size="icon" aria-label="Save">
        <SaveIcon />
      </Button>
      <Button variant="secondary" size="icon-sm" aria-label="Save">
        <SaveIcon />
      </Button>
      <Button variant="secondary" size="icon-xs" aria-label="Save">
        <SaveIcon />
      </Button>
    </div>
  ),
};
export const Disabled: Story = { args: { disabled: true } };
export const PendingWithIcon: Story = {
  args: {
    pending: true,
    children: (
      <>
        <SaveIcon />
        Save
      </>
    ),
  },
};
export const PendingWithoutIcon: Story = { args: { pending: true, children: "Save" } };
