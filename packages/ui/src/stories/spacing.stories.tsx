import type { Meta, StoryObj } from "@storybook/react-vite";
import { PageHeader } from "./foundations/page-header";
import {
  RadiusSection,
  ShadowSection,
  SizeSection,
  SpacingScaleSection,
} from "./foundations/spacing-sections";

function SpacingPage() {
  return (
    <div className="flex w-[64rem] max-w-full flex-col gap-10 p-6 font-sans">
      <PageHeader
        title="Spacing, shape and depth"
        description="A 4px spacing grid, three corner radii and flat surfaces. Cards and sections are set apart by hairlines; only popovers, menus, dialogs and sheets float."
      />
      <SpacingScaleSection />
      <RadiusSection />
      <ShadowSection />
      <SizeSection />
    </div>
  );
}

const meta = {
  title: "Foundations/Spacing & Elevation",
  component: SpacingPage,
  parameters: { layout: "padded" },
} satisfies Meta<typeof SpacingPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Scale: Story = {};
