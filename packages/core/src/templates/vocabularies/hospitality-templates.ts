import type { VocabularyTemplate } from "./vocabulary-template";

/** For manor houses and other venues with rooms to sleep in. */
export const bedTypesTemplate: VocabularyTemplate = {
  key: "bed-types",
  name: "Bed types",
  group: "hospitality",
  values: ["Single bed", "Double bed", "Twin beds", "Extra bed", "Cot"],
};

/** Lets the floor and the kitchen prepare for what the table is celebrating. */
export const occasionTemplate: VocabularyTemplate = {
  key: "occasion",
  name: "Occasion",
  group: "hospitality",
  values: ["Birthday", "Anniversary", "Company dinner", "Graduation", "Memorial gathering"],
};

export const drinkPackageTemplate: VocabularyTemplate = {
  key: "drink-package",
  name: "Drink package",
  group: "hospitality",
  values: ["Alcohol-free", "Wine pairing", "Open bar", "Soft drinks only", "Welcome drink"],
};

export const serviceFlagsTemplate: VocabularyTemplate = {
  key: "service-flags",
  name: "Service flags",
  group: "hospitality",
  values: ["High chair", "Birthday cake", "Candles", "Allergy-aware plating", "Quiet table"],
};
