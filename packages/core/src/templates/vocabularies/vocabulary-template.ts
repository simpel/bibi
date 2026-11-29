/** Where the import picker files a template. Labels live in i18n (`vocabulary.templateGroups`). */
export const VOCABULARY_TEMPLATE_GROUPS = [
  "food",
  "access",
  "resources",
  "visits",
  "hospitality",
] as const;
export type VocabularyTemplateGroup = (typeof VOCABULARY_TEMPLATE_GROUPS)[number];

/** A list an organization can import and then edit freely (ADR 0021). Data, not code. */
export type VocabularyTemplate = {
  key: string;
  /** Name of the list the import creates, e.g. "Allergens". */
  name: string;
  group: VocabularyTemplateGroup;
  values: readonly string[];
};
