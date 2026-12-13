import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "./badge";

const meta = {
  title: "Components/Badge",
  component: Badge,
  args: { children: "Option" },
  argTypes: {
    tone: { control: "select", options: ["neutral", "info", "success", "attention", "danger"] },
    emphasis: { control: "select", options: ["subtle", "solid", "outline"] },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Every tone at every emphasis. Subtle is the default. */
export const Matrix: Story = {
  render: () => (
    <div className="grid gap-3">
      {(["subtle", "solid", "outline"] as const).map((emphasis) => (
        <div key={emphasis} className="flex flex-wrap items-center gap-2">
          {(["neutral", "info", "success", "attention", "danger"] as const).map((tone) => (
            <Badge key={tone} tone={tone} emphasis={emphasis}>
              {tone}
            </Badge>
          ))}
        </div>
      ))}
    </div>
  ),
};

/** An organisation status: outline badge, the organisation's colour only in the dot. */
export const OrganisationColour: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Badge dot="var(--chart-1)">Tentative</Badge>
      <Badge dot="var(--chart-2)">Confirmed</Badge>
      <Badge dot="var(--chart-4)">Invoiced</Badge>
    </div>
  ),
};

export const Count: Story = { args: { tone: "danger", emphasis: "solid", children: "12" } };
