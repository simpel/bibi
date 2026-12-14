import type { Meta, StoryObj } from "@storybook/react-vite";
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "./alert";

const meta = {
  title: "Components/Alert",
  component: Alert,
  argTypes: {
    tone: { control: "select", options: ["neutral", "info", "success", "attention", "danger"] },
  },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Neutral: Story = {
  render: (args) => (
    <Alert {...args}>
      <InfoIcon aria-hidden />
      <AlertTitle>Heads up</AlertTitle>
      <AlertDescription>Holds expire on 12 November.</AlertDescription>
    </Alert>
  ),
};

export const Info: Story = {
  args: { tone: "info" },
  render: (args) => (
    <Alert {...args}>
      <InfoIcon aria-hidden />
      <AlertTitle>Invoice sent</AlertTitle>
      <AlertDescription>The customer can pay by card or Swish from the link.</AlertDescription>
    </Alert>
  ),
};

export const Success: Story = {
  args: { tone: "success" },
  render: (args) => (
    <Alert {...args}>
      <CircleCheckIcon aria-hidden />
      <AlertTitle>Payment received</AlertTitle>
      <AlertDescription>The order is paid in full.</AlertDescription>
    </Alert>
  ),
};

/** An advisory issue: outside opening hours. */
export const Attention: Story = {
  args: { tone: "attention" },
  render: (args) => (
    <Alert {...args}>
      <TriangleAlertIcon aria-hidden />
      <AlertTitle>Outside opening hours</AlertTitle>
      <AlertDescription>Dinner ends after the venue closes.</AlertDescription>
    </Alert>
  ),
};

/** A hard clash: another order holds the room. */
export const Danger: Story = {
  args: { tone: "danger" },
  render: (args) => (
    <Alert {...args}>
      <CircleAlertIcon aria-hidden />
      <AlertTitle>Double booked</AlertTitle>
      <AlertDescription>Morning session: #1042 holds the room 09:00–11:00.</AlertDescription>
    </Alert>
  ),
};
