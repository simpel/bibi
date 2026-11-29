import { getTranslations } from "next-intl/server";
import { FloorLegend } from "./floor-legend";
import { FloorPlanDrawing } from "./floor-plan-drawing";
import { MockupFrame } from "./mockup-frame";

/** The restaurant section's view: tonight's floor plan with booked, walk-in and free tables. */
export async function FloorMockup() {
  const t = await getTranslations("site.mockup.day");
  return (
    <MockupFrame title={t("floor")} className="shadow-xl">
      <FloorPlanDrawing />
      <FloorLegend />
    </MockupFrame>
  );
}
