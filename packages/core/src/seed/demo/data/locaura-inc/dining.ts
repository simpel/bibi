import type { DemoDining, DemoFloorPiece, DemoFloorPlan, DemoItem } from "../../config-types";

const CANTEEN = "The Canteen";
const round = "Round table Ø150";
const rect = "Table 120 × 60";
const long = "Table 180 × 80";
const outside = { seatsTop: 0, seatsBottom: 3 };

/** The restaurant: a room with setups, drawn for table booking (ADR 0119). */
export const canteenRoom: DemoItem = {
  type: "Room",
  name: CANTEEN,
  fields: { Floor: 1, "Area m²": 200, "Natural light": true, View: "Sea" },
  ...{ maxPeople: 50, priceKr: 1200, priceUnit: "PER_HOUR" },
};

type PieceInput = { label: string; x: number; y: number };

const two = ({ label, x, y }: PieceInput): DemoFloorPiece => ({
  ...{ kind: round, x, y, label, seats: 2, widthCm: 80, depthCm: 80 },
  ...{ minCovers: 1, maxCovers: 2, onlineBookable: true },
});
const four = ({ label, x, y }: PieceInput): DemoFloorPiece => ({
  ...{ kind: rect, x, y, label, seatsTop: 2, seatsBottom: 2, minCovers: 2, maxCovers: 4 },
});
const six = ({ label, x, y }: PieceInput): DemoFloorPiece => ({
  ...{ kind: long, x, y, label, minCovers: 4, maxCovers: 6 },
});

/** Eureka drawn to scale (a U-shape and a banquet) and the Canteen's ten tables. */
export const locauraIncFloorPlans: readonly DemoFloorPlan[] = [
  {
    ...{ item: "Eureka", widthCm: 1200, depthCm: 750 },
    fixed: [
      { kind: "Screen", x: 600, y: 8 },
      { kind: "Door", x: 1150, y: 750, emergencyExit: true },
      { kind: "Window", x: 0, y: 375 },
    ],
    layouts: [
      {
        name: "U-shape",
        pieces: [
          { kind: long, x: 200, y: 290, rotation: 90, ...outside },
          { kind: long, x: 200, y: 470, rotation: 90, ...outside },
          { kind: long, x: 1000, y: 290, rotation: 270, ...outside },
          { kind: long, x: 1000, y: 470, rotation: 270, ...outside },
          ...[330, 510, 690, 870].map((x) => ({ kind: long, x, y: 600, ...outside })),
        ],
      },
      {
        name: "Banquet",
        pieces: [230, 580, 930].flatMap((x, column) =>
          [230, 560].map((y, row) => ({
            ...{ kind: "Round table Ø180", x, y, label: String(row * 3 + column + 1) },
          })),
        ),
      },
    ],
  },
  {
    ...{ item: CANTEEN, widthCm: 1800, depthCm: 1100 },
    fixed: [
      { kind: "Window", x: 450, y: 0 },
      { kind: "Window", x: 1050, y: 0 },
      { kind: "Door", x: 1650, y: 1100, emergencyExit: true },
    ],
    layouts: [
      {
        ...{ name: "Dinner", useSeats: true },
        pieces: [
          ...[300, 550, 800].map((x, i) => two({ label: String(i + 1), x, y: 150 })),
          ...[300, 650, 1000, 1350].map((x, i) => four({ label: String(i + 4), x, y: 450 })),
          six({ label: "8", x: 450, y: 800 }),
          six({ label: "9", x: 700, y: 800 }),
          four({ label: "10", x: 1150, y: 800 }),
        ],
      },
    ],
  },
];

/** The Canteen's table booking: lunch on weekdays, dinner Tuesday to Saturday. */
export const locauraIncDining: readonly DemoDining[] = [
  {
    ...{ item: CANTEEN, slug: "canteen", openDays: 60, tableLayout: "Dinner", copies: ["Lunch"] },
    combinations: [
      { name: "Long table", tables: ["8", "9"], minCovers: 8, maxCovers: 12, onlineBookable: true },
    ],
    guests: ["Appleby", "Bramble", "Cobbleworth", "Dimple", "Elderflower", "Fennimore"].map(
      (name, index) => ({ name, phone: `+46 70 222 33 0${index + 1}` }),
    ),
    needs: [
      { list: "Allergens", value: "Gluten" },
      { list: "Allergens", value: "Peanuts" },
      { list: "Diet", value: "Vegan" },
    ],
    reservations: {
      ...{ lunchTimes: ["11:30", "12:30"], dinnerTimes: ["17:30", "18:30", "19:30"] },
      ...{ lunchWeekdays: [0, 1, 2, 3, 4], dinnerWeekdays: [1, 2, 3, 4, 5] },
      ...{ days: 7, outcomes: true, blockTables: ["1", "2"] },
    },
    services: [
      {
        ...{ name: "Lunch", layout: "Lunch", weekdays: [0, 1, 2, 3, 4] },
        ...{ first: "11:30", last: "13:30", maxCoversPerSlot: 20 },
        turnTimes: [
          { upToParty: 4, minutes: 75 },
          { upToParty: 100, minutes: 90 },
        ],
      },
      {
        ...{ name: "Dinner", layout: "Dinner", weekdays: [1, 2, 3, 4, 5] },
        ...{ first: "17:00", last: "21:00", maxCoversPerSlot: 24 },
        turnTimes: [
          { upToParty: 2, minutes: 90 },
          { upToParty: 100, minutes: 120 },
        ],
        ...{ depositFromParty: 8, depositPerCoverMinor: 20_000 },
        exceptions: [{ month: 12, day: 24, closed: true, note: "Christmas Eve" }],
      },
    ],
    page: {
      intro: {
        sv: "Boka bord i The Canteen, Locauras restaurang med havsutsikt. Lunch vardagar och middag tisdag till lördag.",
        en: "Book a table at The Canteen, Locaura's restaurant with a sea view. Lunch on weekdays and dinner Tuesday to Saturday.",
      },
      policy: {
        sv: "Avboka kostnadsfritt senast tre timmar före. Sällskap från åtta personer betalar en deposition på 200 kr per person.",
        en: "Cancel free of charge up to three hours before. Parties of eight or more pay a deposit of SEK 200 per person.",
      },
    },
  },
];
