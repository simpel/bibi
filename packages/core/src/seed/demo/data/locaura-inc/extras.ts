import type { DemoCustomisationGroup, DemoItem, DemoPart } from "../../config-types";

type EquipmentInput = { name: string; kr: number; tag: string };

const equipment = ({ name, kr, tag }: EquipmentInput): DemoItem => ({
  type: "Equipment",
  name,
  fields: { "Asset tag": tag },
  ...{ priceKr: kr, priceUnit: "FLAT" },
});

const hour = 60;

type PackageInput = Pick<DemoItem, "name" | "customisations"> & { kr: number; parts: DemoPart[] };

const pkg = ({ name, kr, parts, customisations }: PackageInput): DemoItem => ({
  type: "Package",
  name,
  ...{ priceKr: kr, priceUnit: "PER_PERSON", parts },
  ...(customisations ? { customisations } : {}),
});

const roomChoice = ({ hours }: { hours: number }): DemoCustomisationGroup => ({
  name: "Room",
  options: ["Eureka", "Think Tank", "Brainstorm"].map((name) => ({
    ...{ name, offsetMinutes: 0, durationMinutes: hours * hour },
  })),
});

/** Locaura Inc's equipment, activities and packages (offsets from the start). */
export const locauraIncExtras: readonly DemoItem[] = [
  equipment({ name: "Projector", kr: 450, tag: "LOC-AV-001" }),
  equipment({ name: "Flipchart (with pens that work)", kr: 150, tag: "LOC-FU-001" }),
  equipment({ name: "Hearing loop", kr: 0, tag: "LOC-AV-002" }),
  equipment({ name: "Confetti cannon", kr: 300, tag: "LOC-FX-001" }),
  {
    ...{ type: "Activity", name: "Escape room: The Missing Stapler" },
    ...{ priceKr: 395, priceUnit: "PER_PERSON", durationMinutes: hour },
  },
  {
    ...{ type: "Activity", name: "Guided tour of the premises" },
    ...{ priceKr: 1200, priceUnit: "FLAT", durationMinutes: 90 },
  },
  pkg({
    ...{ name: "Half-day meeting", kr: 545 },
    customisations: [roomChoice({ hours: 4 })],
    parts: [
      { name: "Morning break", offsetMinutes: 90 },
      { name: "Working lunch", offsetMinutes: 210 },
    ],
  }),
  pkg({
    ...{ name: "Full-day meeting", kr: 795 },
    customisations: [roomChoice({ hours: 8 })],
    parts: [
      { name: "Morning break", offsetMinutes: 90 },
      { name: "Working lunch", offsetMinutes: 210 },
      { name: "Afternoon break", offsetMinutes: 360 },
    ],
  }),
];
