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
  type: "Room",
  name,
  fields: { Floor: floor, "Area m²": area, "Natural light": light, View: view },
  ...{ maxPeople: area, priceKr: kr, priceUnit: "PER_HOUR", layouts },
});

/** Locaura Inc's five meeting rooms. Price per hour excl. VAT. */
export const locauraIncRooms: readonly DemoItem[] = [
  room({
    ...{ name: "The Big Idea", floor: 1, area: 200, light: true, view: "Sea", kr: 3900 },
    layouts: { Theatre: 160, Classroom: 90, Banquet: 120, Reception: 180 },
  }),
  room({
    ...{ name: "Eureka", floor: 2, area: 80, light: true, view: "Garden", kr: 1800 },
    layouts: { Theatre: 60, "U-shape": 24, Cabaret: 40, Banquet: 48 },
  }),
  room({
    ...{ name: "Think Tank", floor: 2, area: 45, light: true, view: "Sea", kr: 950 },
    layouts: { Boardroom: 16, "U-shape": 14 },
  }),
  room({
    ...{ name: "Brainstorm", floor: 3, area: 40, light: true, view: "The car park", kr: 850 },
    layouts: { Boardroom: 12 },
  }),
  room({
    ...{ name: "Lightbulb", floor: 3, area: 20, light: false, view: "The car park", kr: 450 },
    layouts: { Boardroom: 6 },
  }),
];

const dish = ({ name, allergens = [] }: { name: string; allergens?: string[] }): DemoItem => ({
  type: "Dish",
  name,
  fields: allergens.length ? { Allergens: allergens } : {},
});

const sulphites = "Sulphur dioxide/sulphites";

/** Locaura Inc's dishes, tagged with what they contain. Dishes have no price of their own. */
export const locauraIncDishes: readonly DemoItem[] = [
  dish({ name: "Sourdough toast with butter", allergens: ["Gluten", "Milk"] }),
  dish({ name: "Fruit platter" }),
  dish({ name: "Cinnamon swirl", allergens: ["Gluten", "Milk", "Eggs"] }),
  dish({ name: "Lemon drizzle cake", allergens: ["Gluten", "Eggs", "Milk"] }),
  dish({ name: "Suspiciously good brownie", allergens: ["Gluten", "Eggs", "Milk", "Tree nuts"] }),
  dish({ name: "Garden salad and bread", allergens: ["Gluten"] }),
  dish({ name: "Roast cod, brown butter", allergens: ["Fish", "Milk"] }),
  dish({ name: "Chicken with tarragon sauce", allergens: ["Milk", "Celery"] }),
  dish({ name: "Mushroom risotto", allergens: ["Milk"] }),
  dish({ name: "Chickpea curry" }),
  dish({ name: "Beetroot tartare", allergens: ["Mustard"] }),
  dish({ name: "Braised short rib", allergens: ["Celery", sulphites] }),
  dish({ name: "Celeriac steak", allergens: ["Celery", "Mustard"] }),
  dish({ name: "Chocolate mousse", allergens: ["Eggs", "Milk"] }),
  dish({ name: "Berry sorbet" }),
];

type DrinkInput = Pick<DemoItem, "name" | "priceUnit"> & { kr: number; alcoholic: boolean };

const drink = ({ name, kr, priceUnit, alcoholic }: DrinkInput): DemoItem => ({
  type: "Drink",
  name,
  fields: { Alcoholic: alcoholic, ...(alcoholic ? { Allergens: [sulphites] } : {}) },
  ...{ priceKr: kr, priceUnit },
});

/** Locaura Inc's drinks, excl. VAT per person or each. */
export const locauraIncDrinks: readonly DemoItem[] = [
  drink({ name: "Coffee and tea", kr: 35, priceUnit: "PER_PERSON", alcoholic: false }),
  drink({ name: "Still water", kr: 25, priceUnit: "PER_UNIT", alcoholic: false }),
  drink({ name: "Sparkling welcome drink", kr: 95, priceUnit: "PER_PERSON", alcoholic: true }),
  drink({ name: "Alcohol-free fizz", kr: 65, priceUnit: "PER_PERSON", alcoholic: false }),
];

const named = ({ names }: { names: readonly string[] }) => names.map((name) => ({ name }));

type MealInput = Pick<DemoItem, "name" | "parts" | "customisations"> & {
  kr: number;
  style: string;
};

const meal = ({ name, kr, style, parts, customisations }: MealInput): DemoItem => ({
  type: "Meal",
  name,
  fields: { "Service style": style },
  ...{ priceKr: kr, priceUnit: "PER_PERSON", vatRatePercent: 12 },
  ...(parts ? { parts } : {}),
  ...(customisations ? { customisations } : {}),
});

/** Locaura Inc's meals: parts outside a customisation group are always served. */
export const locauraIncMeals: readonly DemoItem[] = [
  meal({
    ...{ name: "Morning break", kr: 65, style: "Buffet" },
    parts: named({ names: ["Coffee and tea"] }),
    customisations: [
      { name: "Snack", options: named({ names: ["Cinnamon swirl", "Fruit platter"] }) },
    ],
  }),
  meal({
    ...{ name: "Afternoon break", kr: 65, style: "Buffet" },
    parts: named({ names: ["Coffee and tea"] }),
    customisations: [
      {
        name: "Snack",
        options: named({
          names: ["Lemon drizzle cake", "Suspiciously good brownie", "Fruit platter"],
        }),
      },
    ],
  }),
  meal({
    ...{ name: "Working lunch", kr: 245, style: "Buffet" },
    parts: named({ names: ["Garden salad and bread", "Still water"] }),
    customisations: [
      {
        ...{ name: "Main course", pick: 3, minPick: 1, split: true },
        options: named({
          names: [
            "Roast cod, brown butter",
            "Chicken with tarragon sauce",
            "Mushroom risotto",
            "Chickpea curry",
          ],
        }),
      },
    ],
  }),
  meal({
    ...{ name: "Three-course dinner", kr: 595, style: "Plated" },
    customisations: [
      { name: "Starter", options: named({ names: ["Beetroot tartare"] }) },
      {
        ...{ name: "Main course", pick: 2, minPick: 1, split: true },
        options: named({ names: ["Braised short rib", "Celeriac steak"] }),
      },
      { name: "Dessert", options: named({ names: ["Chocolate mousse", "Berry sorbet"] }) },
    ],
  }),
];
