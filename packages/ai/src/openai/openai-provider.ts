import { createOpenAI, type OpenAIProvider } from "@ai-sdk/openai";
import { getEnv } from "@bibi/config";

/** `OPENAI_API_KEY` from config, or null when it is missing. */
export function openAiApiKey(): string | null {
  return getEnv().OPENAI_API_KEY ?? null;
}

export type OpenAiProviderInput = { apiKey: string };

/**
 * The AI SDK OpenAI provider (ADR 0127); model ids are OpenAI model names (`AI_MODELS`). Always
 * OpenAI's standard global endpoint, written out so a stray `OPENAI_BASE_URL` can't redirect it.
 */
export function openAiProvider({ apiKey }: OpenAiProviderInput): OpenAIProvider {
  return createOpenAI({ apiKey, baseURL: "https://api.openai.com/v1" });
}
