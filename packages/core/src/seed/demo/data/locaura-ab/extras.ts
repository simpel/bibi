import type { DemoCustomisationGroup, DemoItem, DemoPart } from "../../config-types";

type EquipmentInput = { name: string; kr: number; tag: string };

const equipment = ({ name, kr, tag }: EquipmentInput): DemoItem => ({
  type: "Utrustning",
  name,
  fields: { Inventarienummer: tag },
  ...{ priceKr: kr, priceUnit: "FLAT" },
});

const hour = 60;

type PackageInput = Pick<DemoItem, "name" | "customisations"> & { kr: number; parts: DemoPart[] };

const pkg = ({ name, kr, parts, customisations }: PackageInput): DemoItem => ({
  type: "Paket",
  name,
  ...{ priceKr: kr, priceUnit: "PER_PERSON", parts },
  ...(customisations ? { customisations } : {}),
});

const roomChoice = ({ hours }: { hours: number }): DemoCustomisationGroup => ({
  name: "Lokal",
  options: ["Höskullen", "Vedboden", "Mjölkrummet"].map((name) => ({
    ...{ name, offsetMinutes: 0, durationMinutes: hours * hour },
  })),
});

/** Locaura AB's equipment, activities and packages (offsets from the start). */
export const locauraAbExtras: readonly DemoItem[] = [
  equipment({ name: "Projektor", kr: 450, tag: "FIK-AV-001" }),
  equipment({ name: "Blädderblock (med pennor som fungerar)", kr: 150, tag: "FIK-FU-001" }),
  equipment({ name: "Hörslinga", kr: 0, tag: "FIK-AV-002" }),
  equipment({ name: "Konfettikanon", kr: 300, tag: "FIK-FX-001" }),
  {
    ...{ type: "Aktivitet", name: "Escape room: Den försvunna häftapparaten" },
    ...{ priceKr: 395, priceUnit: "PER_PERSON", durationMinutes: hour },
  },
  {
    ...{ type: "Aktivitet", name: "Gårdsvandring med guide" },
    ...{ priceKr: 1200, priceUnit: "FLAT", durationMinutes: 90 },
  },
  pkg({
    ...{ name: "Halvdagsmöte", kr: 545 },
    customisations: [roomChoice({ hours: 4 })],
    parts: [
      { name: "Förmiddagsfika", offsetMinutes: 90 },
      { name: "Arbetslunch", offsetMinutes: 210 },
    ],
  }),
  pkg({
    ...{ name: "Heldagsmöte", kr: 795 },
    customisations: [roomChoice({ hours: 8 })],
    parts: [
      { name: "Förmiddagsfika", offsetMinutes: 90 },
      { name: "Arbetslunch", offsetMinutes: 210 },
      { name: "Eftermiddagsfika", offsetMinutes: 360 },
    ],
  }),
];
