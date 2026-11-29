import { euAllergensTemplate } from "./eu-14-allergens";
import {
  accessibilityNeedsTemplate,
  assistedEvacuationTemplate,
  dietTemplate,
  languagesTemplate,
  mainCourseChoiceTemplate,
} from "./guest-need-templates";
import {
  bedTypesTemplate,
  drinkPackageTemplate,
  occasionTemplate,
  serviceFlagsTemplate,
} from "./hospitality-templates";
import { avEquipmentTemplate, staffingNeedsTemplate } from "./resource-templates";
import {
  activityAddOnsTemplate,
  ageGroupsTemplate,
  arrivalTemplate,
  audioGuidesTemplate,
  schoolVisitNeedsTemplate,
} from "./visit-templates";
import type { VocabularyTemplate } from "./vocabulary-template";

export const VOCABULARY_TEMPLATE_KEYS = [
  "eu-14-allergens",
  "diet",
  "main-course-choice",
  "accessibility-needs",
  "assisted-evacuation",
  "languages",
  "av-equipment",
  "staffing-needs",
  "age-groups",
  "audio-guides",
  "school-visit-needs",
  "activity-add-ons",
  "arrival",
  "bed-types",
  "occasion",
  "drink-package",
  "service-flags",
] as const;
export type VocabularyTemplateKey = (typeof VOCABULARY_TEMPLATE_KEYS)[number];

const TEMPLATES: Record<VocabularyTemplateKey, VocabularyTemplate> = {
  "eu-14-allergens": euAllergensTemplate,
  diet: dietTemplate,
  "main-course-choice": mainCourseChoiceTemplate,
  "accessibility-needs": accessibilityNeedsTemplate,
  "assisted-evacuation": assistedEvacuationTemplate,
  languages: languagesTemplate,
  "av-equipment": avEquipmentTemplate,
  "staffing-needs": staffingNeedsTemplate,
  "age-groups": ageGroupsTemplate,
  "audio-guides": audioGuidesTemplate,
  "school-visit-needs": schoolVisitNeedsTemplate,
  "activity-add-ons": activityAddOnsTemplate,
  arrival: arrivalTemplate,
  "bed-types": bedTypesTemplate,
  occasion: occasionTemplate,
  "drink-package": drinkPackageTemplate,
  "service-flags": serviceFlagsTemplate,
};

export type GetVocabularyTemplateInput = { key: VocabularyTemplateKey };

export function getVocabularyTemplate({ key }: GetVocabularyTemplateInput): VocabularyTemplate {
  return TEMPLATES[key];
}

export type VocabularyTemplateSummary = Pick<VocabularyTemplate, "name" | "group"> & {
  key: VocabularyTemplateKey;
  valueCount: number;
};

/** What the import picker shows: every template, in registry order. */
export function listVocabularyTemplates(): VocabularyTemplateSummary[] {
  return VOCABULARY_TEMPLATE_KEYS.map((key) => {
    const { name, group, values } = TEMPLATES[key];
    return { key, name, group, valueCount: values.length };
  });
}
