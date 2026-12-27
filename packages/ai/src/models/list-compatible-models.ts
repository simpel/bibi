import { aiFeature, type ListCompatibleModels } from "@bibi/core";
import { AI_MODEL_CATALOG } from "../ai-models";

/**
 * Core's `ListCompatibleModels` (ADR 0015): the OpenAI models (`AI_MODELS`) of the
 * feature's type with its required tags and, for embedding features, its dimensions.
 */
export const listCompatibleModels: ListCompatibleModels = async ({ feature: id }) => {
  const feature = aiFeature({ feature: id });
  return AI_MODEL_CATALOG.filter(
    ({ model, dimensions }) =>
      model.type === feature.modelType &&
      feature.requires.tags.every((tag) => model.tags.includes(tag)) &&
      (feature.requires.dimensions === null || dimensions === feature.requires.dimensions),
  ).map(({ model }) => model);
};
