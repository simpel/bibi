---
title: Search and skills
description: How entities are embedded and searched with pgvector, and how skills are stored and loaded into the assistant.
sidebar:
  order: 12
---

- Searchable entities implement `Embeddable` and are listed in `SEARCHABLE_ENTITIES`. Search fails closed: a hit of an unlisted type or an entity the caller cannot see is dropped.
- Indexing runs after commit, in-process, and never changes the command's result. A reindex repairs gaps by content hash.
- `search` is hybrid: full-text plus cosine similarity in the same Postgres, fused with reciprocal rank fusion.
- Skills (System, Organization, Personal) are core entities that are themselves embeddable. The assistant lists them in its prompt and loads one on demand with `load_skill`.

## Indexing

```mermaid
flowchart TD
    CMD["core execute(): command commits"] --> HOOK["indexing hook (after commit)"]
    HOOK --> T["targets: output entity plus alsoIndexed"]
    T --> LOAD["embeddable.load() through org-scoped db"]
    LOAD --> GONE{"entity found?"}
    GONE -- "no" --> DEL["delete embedding row"]
    GONE -- "yes" --> TXT["embeddable.toText()"]
    TXT --> H{"content hash changed?"}
    H -- "no" --> SKIP["unchanged"]
    H -- "yes" --> EMB["embed() via AI Gateway"]
    EMB --> UP["upsert Embedding row"]
    HOOK -. "error" .-> LOG["log search.index_failed"]
```

1. `createIndexingHook` (`packages/core/src/search/indexing-hook.ts`) is passed as an `afterCommit` hook to `execute` by each surface (for example `apps/mcp/src/server/create-tools.ts`, `packages/graphql/src/server/create-handler.ts`, `packages/api/src/create-rest-handler.ts`). For `changeSet.apply` it indexes each step's output.
2. `indexEntity` (`packages/core/src/search/index-entity.ts`) loads the entity, builds text with `toText`, and compares a content hash (`search/content-hash.ts`) to the stored one. Missing or archived entities are removed.
3. Failures are logged as `search.index_failed` and swallowed (ADR 0030).
4. `createEmbed` (`packages/ai/src/embeddings/create-embed.ts`) calls `embedMany` through AI Gateway with the model a superadmin chose for `search.embedding`, 1536 dimensions. Without `AI_GATEWAY_API_KEY` outside production it uses a deterministic placeholder.
5. `pnpm --filter @bibi/ai reindex` re-embeds rows with another model and indexes stale entities (`packages/ai/src/embeddings/reindex/`).
6. Embeddable entities today: venue, item, customer, contact, conversation and skill (`packages/core/src/search/embeddables.ts`).

## Search query path

```mermaid
sequenceDiagram
    autonumber
    participant U as Caller (web, REST, GraphQL, MCP)
    participant S as search operation
    participant E as embed()
    participant D as Postgres
    participant F as filterVisibleHits

    U->>S: query, entityTypes, limit
    S->>E: embed query text
    E-->>S: vector
    S->>D: $searchEmbeddings
    D-->>S: RRF-ranked hits
    S->>F: hits, viewer, permissions
    F-->>S: visible hits
    S-->>U: top limit hits
```

1. `createSearchOperation` (`packages/core/src/search/search-operation.ts`) is a query with permission `self:read`. It embeds the query and over-fetches three times the limit so per-user filtering still fills a page.
2. `searchEmbeddings` (`packages/db/src/embeddings/search-embeddings.ts`) runs two CTEs over `Embedding` rows of the organization plus global rows (System skills): vector rank by `<=>` and full-text rank with `websearch_to_tsquery('simple', ...)`. Each branch takes 50 candidates. Score is `1/(60 + rank_vector) + 1/(60 + rank_fts)`.
3. `filterVisibleHits` reloads each hit through its `Embeddable.load` with the viewer, so private conversations and other users' personal skills are dropped, and applies `readPermission`.
4. Relevance is tested on a fixture in `packages/core/test/search-relevance.test.ts`; the expected hit must be in the top 3.

## Skills in the assistant

```mermaid
flowchart TD
    SEED["seedSystemSkills: SKILL.md files"] --> DB["Skill rows: SYSTEM, ORGANIZATION, PERSONAL"]
    USERS["skill_create, update, publish, share"] --> DB
    DB --> IDX["indexed as Embeddable"]
    TURN["chat turn"] --> LIST["skill_list PUBLISHED"]
    LIST --> RANK["rankSkills: search by user text"]
    RANK --> PROMPT["skills in system prompt (JSON-encoded)"]
    PROMPT --> MODEL["model"]
    MODEL --> SS["skill_search tool"]
    MODEL --> LS["load_skill tool"]
    LS --> GET["MCP skill_get"]
    GET --> RES["instructions plus allowedTools restriction"]
```

1. System skills are `SKILL.md` files in `packages/core/src/skills/system/`. `seedSystemSkills` (`packages/core/src/skills/seed-system-skills.ts`) upserts them by source, bumps the version on a content change and archives removed files. It is the only writer of System skills and indexes them globally.
2. Organization and personal skills are written through core operations (`packages/core/src/features/skill/`). `skillEmbeddable` (`features/skill/embeddable.ts`) embeds name, slug, description and up to 4,000 characters of instructions. Visibility comes from `visibleSkillWhere`.
3. On each turn `prepareTools` (`packages/ai/src/chat/prepare-tools.ts`) calls `listPublishedSkills` (MCP `skill_list`, up to 100) and `rankSkills`, which uses MCP `search` with `entityTypes: ["skill"]` and falls back to list order if search fails. The top `ASSISTANT_LIMITS.maxPromptSkills` go into the prompt, JSON-encoded so they cannot add rules.
4. `skill_search` (`packages/ai/src/skills/skill-search-tool.ts`) finds published skills by meaning. `load_skill` (`skills/load-skill-tool.ts`) calls `skill_get`, accepts only PUBLISHED skills and returns the instructions and resources.
5. Loading a skill can only narrow tools: `createToolRestriction` (`skills/tool-restriction.ts`) intersects `allowedTools` with the user's tools and the previous skill. It applies through `activeTools` per step in `streamChat` and a guard in `guardTools`.
6. Skill mutations (`skill_create`, `update`, `publish`, `archive`, `share`, `import`) go through the same approval flow as any AI command. See [Assistant chat and approval](/flows/assistant/).

## Related

- ADR 0008 – Semantic search and skills
- ADR 0030 – Search indexing stays in-process and failure-safe
- ADR 0007 – AI-first UX
- ADR 0015 – Superadmin (model choice in `/mothership/ai-models`)
- `docs/search-relevance.md`
- `packages/ai/CLAUDE.md`
