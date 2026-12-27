import { type AiFeatureId, AppError, err, ok, type Result, resolveAiModel } from "@bibi/core";
import type { LanguageModel } from "ai";
import { openAiApiKey, openAiProvider } from "../openai/openai-provider";

export type ChosenModel = { model: LanguageModel; modelId: string };

export type ConfiguredLanguageModelInput = {
  feature: AiFeatureId;
  /** Default `OPENAI_API_KEY` from config. `null` = not set. */
  apiKey?: string | null;
};

/**
 * The OpenAI model a superadmin chose for the feature, e.g. `assistant.chat` (ADR 0015). No
 * fallback: unconfigured → UNAVAILABLE (logged as `ai.modelNotConfigured` by core); without
 * `OPENAI_API_KEY` → UNAVAILABLE.
 */
export async function configuredLanguageModel({
  feature,
  apiKey: apiKeyInput,
}: ConfiguredLanguageModelInput): Promise<Result<ChosenModel>> {
  const modelId = await resolveAiModel({ feature });
  if (!modelId.ok) return modelId;
  const apiKey = apiKeyInput === undefined ? openAiApiKey() : apiKeyInput;
  if (!apiKey) {
    const message = "OPENAI_API_KEY is not set";
    return err({ error: new AppError({ code: "UNAVAILABLE", message }) });
  }
  const model = openAiProvider({ apiKey })(modelId.value);
  return ok({ value: { model, modelId: modelId.value } });
}
