import type { Meta, StoryObj } from "@storybook/react-vite";
import { InteractiveHeroNumberDemo } from "./foundations/hero-number-demo";
import { PageHeader } from "./foundations/page-header";
import { RunsheetScheduleView } from "./foundations/runsheet-schedule";
import { TypefaceCards, TypeScaleSection } from "./foundations/typography-sections";

function TypographyPage() {
  return (
    <div className="flex w-[64rem] max-w-full flex-col gap-10 p-6 font-sans">
      <PageHeader
        title="Typography"
        description="Three faces with fixed roles. Source Serif 4 sets the page title, Schibsted Grotesk sets everything read or clicked, and Archivo Expanded marks labels and key figures. Numbers that line up use tabular figures."
      />
      <TypefaceCards />
      <TypeScaleSection />
    </div>
  );
}

const meta = {
  title: "Foundations/Typography",
  component: TypographyPage,
  parameters: { layout: "padded" },
} satisfies Meta<typeof TypographyPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Hierarchy: Story = {};

export const HeroNumbersWithNumberFlow: Story = {
  name: "Key figures with Number Flow",
  render: () => <InteractiveHeroNumberDemo />,
};

export const RunsheetSchedule: Story = {
  name: "Run sheet timetable",
  render: () => <RunsheetScheduleView />,
};
