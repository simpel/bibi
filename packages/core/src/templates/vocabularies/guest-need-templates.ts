import type { VocabularyTemplate } from "./vocabulary-template";

/** Preferences and beliefs, as opposed to the allergens in `eu-14-allergens`. */
export const dietTemplate: VocabularyTemplate = {
  key: "diet",
  name: "Diet",
  group: "food",
  values: [
    "Vegetarian",
    "Vegan",
    "Pescetarian",
    "Halal",
    "Kosher",
    "Gluten-free (by choice)",
    "Lactose-free (by choice)",
  ],
};

/** The count a kitchen needs for every seated dinner with a set menu. */
export const mainCourseChoiceTemplate: VocabularyTemplate = {
  key: "main-course-choice",
  name: "Main course choice",
  group: "food",
  values: ["Meat", "Fish", "Vegetarian", "Vegan"],
};

export const accessibilityNeedsTemplate: VocabularyTemplate = {
  key: "accessibility-needs",
  name: "Accessibility needs",
  group: "access",
  values: [
    "Wheelchair user",
    "Step-free route",
    "Hearing loop",
    "Sign language interpreter",
    "Visual impairment support",
    "Quiet space",
    "Assistance dog",
  ],
};

/** Counts for the fire marshals; never names. */
export const assistedEvacuationTemplate: VocabularyTemplate = {
  key: "assisted-evacuation",
  name: "Assisted evacuation",
  group: "access",
  values: ["Mobility support", "Hearing support", "Vision support", "Needs an escort"],
};

/** Tour language, interpreter or printed material. */
export const languagesTemplate: VocabularyTemplate = {
  key: "languages",
  name: "Languages",
  group: "access",
  values: ["Swedish", "English", "German", "French", "Spanish", "Mandarin", "Arabic"],
};
