-- AI calls go directly to OpenAI (ADR 0127): stored gateway model ids become the OpenAI model names
-- in `AI_MODELS` (@bibi/ai). Data only.

-- Every language feature runs on the one text model.
UPDATE "AiSetting" SET "modelId" = 'gpt-6-luna'
WHERE "feature" <> 'search.embedding' AND "modelId" <> 'gpt-6-luna';

-- Search embeds with the one embedding model (1536 dimensions, the vector column).
UPDATE "AiSetting" SET "modelId" = 'text-embedding-3-small'
WHERE "feature" = 'search.embedding' AND "modelId" <> 'text-embedding-3-small';

-- Vectors from the same model stay valid: only the id changes, so `reindex` does not redo them.
-- Rows from any other model keep their id and are re-embedded by `pnpm --filter @bibi/ai reindex`.
UPDATE "Embedding" SET "model" = 'text-embedding-3-small'
WHERE "model" = 'openai/text-embedding-3-small';
