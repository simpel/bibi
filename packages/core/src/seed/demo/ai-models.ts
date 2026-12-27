/**
 * The models the demo seed configures for the AI features (ADR 0015, `/admin/ai-models`), so the
 * assistant and search work right after `seed:demo`. OpenAI model names (`AI_MODELS` in
 * `@bibi/ai`); a superadmin can change every one of them. Keyed by `AI_FEATURES` id, so a new feature without an entry here
 * fails to typecheck.
 */
export const DEMO_AI_MODELS = {
  "assistant.chat": "gpt-6-luna",
  "search.embedding": "text-embedding-3-small",
  "order.intakeDraft": "gpt-6-luna",
  "order.title": "gpt-6-luna",
} as const;
