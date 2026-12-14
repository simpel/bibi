import type { Meta, StoryObj } from "@storybook/react-vite";
import { Wordmark } from "../components/wordmark/wordmark";
import { PageHeader } from "./foundations/page-header";
import { SectionHeading } from "./foundations/section-heading";
import { BookingCompositionCard } from "./foundations/tokens-booking-card";
import {
  CorePaletteSection,
  GeometrySection,
  TypographyPurposeSection,
} from "./foundations/tokens-sections";

function OverviewTitle() {
  return (
    <div className="flex items-center gap-3">
      <Wordmark size="lg" label="Bibi" />
      <span className="font-serif text-title font-normal text-foreground">Design system</span>
    </div>
  );
}

function OverviewPage() {
  return (
    <div className="flex w-[64rem] max-w-full flex-col gap-10 p-6 font-sans">
      <PageHeader
        title={<OverviewTitle />}
        description="Tinted greys, one interactive blue and flat surfaces. Source Serif 4 for page titles, Schibsted Grotesk for text, Archivo Expanded for labels and key figures. Light by default, dark selectable."
      />

      <section className="flex flex-col gap-4">
        <SectionHeading
          title="Composition"
          description="An order summary using the tokens together: a serif title, status in a pale pill, labels and key figures in Archivo Expanded, one primary button and hairline borders."
        />
        <BookingCompositionCard />
      </section>

      <CorePaletteSection />
      <TypographyPurposeSection />
      <GeometrySection />
    </div>
  );
}

const meta = {
  title: "Foundations/Overview",
  component: OverviewPage,
  parameters: { layout: "padded" },
} satisfies Meta<typeof OverviewPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {};
