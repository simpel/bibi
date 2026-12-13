import type { DemoItem } from "../../config-types";

type RoomInput = {
  name: string;
  floor: number;
  area: number;
  light: boolean;
  view: string;
  kr: number;
  layouts: Record<string, number>;
};

const room = ({ name, floor, area, light, view, kr, layouts }: RoomInput): DemoItem => ({
  type: "Lokal",
  name,
  fields: { Våning: floor, "Yta m²": area, Dagsljus: light, Utsikt: view },
  ...{ maxPeople: area, priceKr: kr, priceUnit: "PER_HOUR", layouts },
});

/** Locaura AB's five meeting rooms. Price per hour excl. VAT. */
export const locauraAbRooms: readonly DemoItem[] = [
  room({
    ...{ name: "Ladan", floor: 1, area: 200, light: true, view: "Sjön", kr: 3900 },
    layouts: { Biograf: 160, Klassrum: 90, Bankett: 120, Mingel: 180 },
  }),
  room({
    ...{ name: "Höskullen", floor: 2, area: 80, light: true, view: "Ängen", kr: 1800 },
    layouts: { Biograf: 60, "U-bord": 24, Kabaré: 40, Bankett: 48 },
  }),
  room({
    ...{ name: "Vedboden", floor: 2, area: 45, light: true, view: "Sjön", kr: 950 },
    layouts: { Styrelsebord: 16, "U-bord": 14 },
  }),
  room({
    ...{ name: "Mjölkrummet", floor: 3, area: 40, light: true, view: "Komposten", kr: 850 },
    layouts: { Styrelsebord: 12 },
  }),
  room({
    ...{ name: "Hönshuset", floor: 3, area: 20, light: false, view: "Komposten", kr: 450 },
    layouts: { Styrelsebord: 6 },
  }),
];

const dish = ({ name, allergens = [] }: { name: string; allergens?: string[] }): DemoItem => ({
  type: "Rätt",
  name,
  fields: allergens.length ? { Allergener: allergens } : {},
});

const sulphites = "Svaveldioxid och sulfiter";

/** Locaura AB's dishes, tagged with what they contain; no price of their own. */
export const locauraAbDishes: readonly DemoItem[] = [
  dish({ name: "Surdegsmacka med smör", allergens: ["Gluten", "Mjölk"] }),
  dish({ name: "Fruktfat" }),
  dish({ name: "Kanelbulle", allergens: ["Gluten", "Mjölk", "Ägg"] }),
  dish({ name: "Citronkaka", allergens: ["Gluten", "Ägg", "Mjölk"] }),
  dish({ name: "Misstänkt god brownie", allergens: ["Gluten", "Ägg", "Mjölk", "Nötter"] }),
  dish({ name: "Grönsallad och bröd", allergens: ["Gluten"] }),
  dish({ name: "Ugnsbakad torsk, brynt smör", allergens: ["Fisk", "Mjölk"] }),
  dish({ name: "Kyckling med dragonsås", allergens: ["Mjölk", "Selleri"] }),
  dish({ name: "Svamprisotto", allergens: ["Mjölk"] }),
  dish({ name: "Kikärtsgryta" }),
  dish({ name: "Rödbetstartar", allergens: ["Senap"] }),
  dish({ name: "Långkokt högrev", allergens: ["Selleri", sulphites] }),
  dish({ name: "Rotselleribiff", allergens: ["Selleri", "Senap"] }),
  dish({ name: "Chokladmousse", allergens: ["Ägg", "Mjölk"] }),
  dish({ name: "Bärsorbet" }),
];

type DrinkInput = Pick<DemoItem, "name" | "priceUnit"> & { kr: number; alcoholic: boolean };

const drink = ({ name, kr, priceUnit, alcoholic }: DrinkInput): DemoItem => ({
  type: "Dryck",
  name,
  fields: { Alkohol: alcoholic, ...(alcoholic ? { Allergener: [sulphites] } : {}) },
  ...{ priceKr: kr, priceUnit },
});

/** Locaura AB's drinks, excl. VAT per person or each. */
export const locauraAbDrinks: readonly DemoItem[] = [
  drink({ name: "Kaffe och te", kr: 35, priceUnit: "PER_PERSON", alcoholic: false }),
  drink({ name: "Stilla vatten", kr: 25, priceUnit: "PER_UNIT", alcoholic: false }),
  drink({ name: "Mousserande välkomstdrink", kr: 95, priceUnit: "PER_PERSON", alcoholic: true }),
  drink({ name: "Alkoholfri bubbel", kr: 65, priceUnit: "PER_PERSON", alcoholic: false }),
];

const named = ({ names }: { names: readonly string[] }) => names.map((name) => ({ name }));

type MealInput = Pick<DemoItem, "name" | "parts" | "customisations"> & {
  kr: number;
  style: string;
};

const meal = ({ name, kr, style, parts, customisations }: MealInput): DemoItem => ({
  type: "Måltid",
  name,
  fields: { Serveringsform: style },
  ...{ priceKr: kr, priceUnit: "PER_PERSON", vatRatePercent: 12 },
  ...(parts ? { parts } : {}),
  ...(customisations ? { customisations } : {}),
});

/** Locaura AB's meals: parts outside a customisation group are always served. */
export const locauraAbMeals: readonly DemoItem[] = [
  meal({
    ...{ name: "Förmiddagsfika", kr: 65, style: "Buffé" },
    parts: named({ names: ["Kaffe och te"] }),
    customisations: [{ name: "Fikabröd", options: named({ names: ["Kanelbulle", "Fruktfat"] }) }],
  }),
  meal({
    ...{ name: "Eftermiddagsfika", kr: 65, style: "Buffé" },
    parts: named({ names: ["Kaffe och te"] }),
    customisations: [
      {
        name: "Fikabröd",
        options: named({
          names: ["Citronkaka", "Misstänkt god brownie", "Fruktfat"],
        }),
      },
    ],
  }),
  meal({
    ...{ name: "Arbetslunch", kr: 245, style: "Buffé" },
    parts: named({ names: ["Grönsallad och bröd", "Stilla vatten"] }),
    customisations: [
      {
        ...{ name: "Varmrätt", pick: 3, minPick: 1, split: true },
        options: named({
          names: [
            "Ugnsbakad torsk, brynt smör",
            "Kyckling med dragonsås",
            "Svamprisotto",
            "Kikärtsgryta",
          ],
        }),
      },
    ],
  }),
  meal({
    ...{ name: "Trerättersmiddag", kr: 595, style: "Serverat" },
    customisations: [
      { name: "Förrätt", options: named({ names: ["Rödbetstartar"] }) },
      {
        ...{ name: "Varmrätt", pick: 2, minPick: 1, split: true },
        options: named({ names: ["Långkokt högrev", "Rotselleribiff"] }),
      },
      { name: "Efterrätt", options: named({ names: ["Chokladmousse", "Bärsorbet"] }) },
    ],
  }),
];
