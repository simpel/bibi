import { createEmbed } from "@bibi/ai/embed";

/**
 * Embedder for `search` and re-indexing: AI SDK `embedMany` via OpenAI (model chosen in
 * `/admin/ai-models`, 1536 dimensions). Without `OPENAI_API_KEY` it is a deterministic placeholder in development and fails clearly in production (see `@bibi/ai`).
 */
export const embed = createEmbed();
