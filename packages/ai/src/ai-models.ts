import type { AiModel } from "@bibi/core";

/**
 * The OpenAI models Bibi runs on (ADR 0127), called directly with `OPENAI_API_KEY`. A model
 * added here becomes choosable in `/admin/ai-models`. Bibi generates no images.
 */
export const AI_MODELS = {
  /** All chat, text generation and extraction. */
  text: "gpt-6-luna",
  /** Embeddings, 1536 dimensions (the pgvector column). */
  embedding: "text-embedding-3-small",
} as const;

export type AiModelId = (typeof AI_MODELS)[keyof typeof AI_MODELS];

const model = ({ id, type, tags }: Pick<AiModel, "id" | "type" | "tags">): AiModel => ({
  id,
  name: id,
  provider: "openai",
  type,
  description: null,
  contextWindow: null,
  tags,
});

/** The models as `/admin/ai-models` offers them, with what each one can do. */
export const AI_MODEL_CATALOG: readonly { model: AiModel; dimensions: number | null }[] = [
  {
    model: model({ id: AI_MODELS.text, type: "language", tags: ["tool-use"] }),
    dimensions: null,
  },
  {
    model: model({ id: AI_MODELS.embedding, type: "embedding", tags: [] }),
    dimensions: 1536,
  },
];
