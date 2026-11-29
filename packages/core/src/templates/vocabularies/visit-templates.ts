import type { VocabularyTemplate } from "./vocabulary-template";

/** Drives guide ratios and which activities fit a group. */
export const ageGroupsTemplate: VocabularyTemplate = {
  key: "age-groups",
  name: "Age groups",
  group: "visits",
  values: ["Child (under 7)", "Child (7-12)", "Youth (13-17)", "Adult", "Senior (65+)"],
};

export const audioGuidesTemplate: VocabularyTemplate = {
  key: "audio-guides",
  name: "Audio guides",
  group: "visits",
  values: ["Adult tour", "Kids tour", "Easy-read tour", "Sign language video"],
};

export const schoolVisitNeedsTemplate: VocabularyTemplate = {
  key: "school-visit-needs",
  name: "School visit needs",
  group: "visits",
  values: ["Teacher or aide", "Packed lunch", "Lunch room", "Coat storage", "Extra supervision"],
};

export const activityAddOnsTemplate: VocabularyTemplate = {
  key: "activity-add-ons",
  name: "Activity add-ons",
  group: "visits",
  values: ["Guided tour", "Workshop", "Scavenger hunt", "Tasting", "Photo session"],
};

export const arrivalTemplate: VocabularyTemplate = {
  key: "arrival",
  name: "Arrival",
  group: "visits",
  values: ["Coach", "Car", "Taxi", "EV charging", "Accessible parking", "Bicycle parking"],
};
