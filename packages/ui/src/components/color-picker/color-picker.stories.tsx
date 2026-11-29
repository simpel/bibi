import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { ColorPicker } from "./color-picker";

function Controlled({ initial }: { initial: string }) {
  const [value, setValue] = useState(initial);
  return (
    <ColorPicker
      value={value}
      onChange={setValue}
      placeholder="Pick a colour"
      hexLabel="Hex code"
    />
  );
}

const meta = {
  title: "Components/ColorPicker",
  component: Controlled,
  args: { initial: "#1a56db" },
} satisfies Meta<typeof Controlled>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A colour chosen. */
export const Chosen: Story = {};

/** No colour yet: the placeholder shows. */
export const Empty: Story = { args: { initial: "" } };
