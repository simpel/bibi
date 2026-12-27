# 0127 – AI calls go directly to OpenAI

- **Date:** 2026-12-27
- **Status:** Accepted
- **Related:** 0008, 0015, 0084
- **Supersedes:** 0007 in part (point 1, reaching models through Vercel AI Gateway, and its consequence that we depend on AI Gateway)

## Context
- Every model call (assistant, extraction, embeddings) went through Vercel AI Gateway, and the Vercel account is blocked: no AI feature works.
- Stored embeddings are 1536-dimension vectors from OpenAI's `text-embedding-3-small`; a provider with another embedding model means re-embedding everything.

## Decision
1. The Vercel AI SDK stays; models are reached with `@ai-sdk/openai` and `OPENAI_API_KEY`. Without the key: placeholder embeddings outside production, failing embeddings in it, and every other AI feature is UNAVAILABLE.
2. A superadmin still chooses a model per feature in `/admin/ai-models` (ADR 0015), from a fixed list in code (`AI_MODELS` in `packages/ai`): `gpt-6-luna` for text, `text-embedding-3-small` for embeddings. There is no live catalog.
3. Calls use OpenAI's standard API endpoint. OpenAI's EU data residency is not available on this account.
4. Optional `OPENAI_API_BASE_URL` can point at an OpenAI-compatible API root (e.g. a self-hosted LiteLLM), so a gateway can be put in front later without code changes.
5. A data migration rewrites stored gateway ids to these names; vectors from `text-embedding-3-small` stay valid and are not re-embedded.

## Rejected
- **OpenAI models through a cloud platform's EU region.** Needed per-model quota that was not granted, and more infrastructure for one app.
- **Another hosted gateway.** Swaps one third-party dependency for another; `OPENAI_API_BASE_URL` keeps that door open without committing now.

## Consequences
- OpenAI, a US company, is a sub-processor for assistant questions and the text search is built from, so that data may be transferred outside the EU and the EEA (the legal page names it).
- Only OpenAI models can be chosen until a gateway sits behind `OPENAI_API_BASE_URL`; adding a model is a code change in `AI_MODELS`.
- Prices are no longer shown in `/admin/ai-models`.
