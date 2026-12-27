import { describe, expect, it } from "vitest";
import { filterAiFeatures, sortAiFeatures } from "./filter-ai-features";
import type { AiFeatureRow } from "./model-options";

const mockT = ((key: string) => {
  if (key === "features.assistantChat.name") return "Assistant";
  if (key === "features.assistantChat.description") return "Chat assistant";
  if (key === "features.searchEmbedding.name") return "Semantic search";
  if (key === "features.searchEmbedding.description") return "Indexes and searches";
  return key;
}) as unknown as Parameters<typeof filterAiFeatures>[0]["t"];

const openAiModel = ({ id, type }: { id: string; type: "language" | "embedding" }) => ({
  id,
  name: id,
  provider: "openai",
  type,
  description: null,
  contextWindow: null,
  tags: [],
});

const sampleRows: AiFeatureRow[] = [
  {
    setting: {
      id: "assistant.chat",
      modelType: "language",
      requiresReindex: false,
      modelId: "gpt-6-luna",
      updatedAt: new Date("2026-01-01"),
      updatedBy: "user_1",
    },
    models: [openAiModel({ id: "gpt-6-luna", type: "language" })],
  },
  {
    setting: {
      id: "search.embedding",
      modelType: "embedding",
      requiresReindex: true,
      modelId: "text-embedding-3-small",
      updatedAt: new Date("2026-02-01"),
      updatedBy: "user_2",
    },
    models: [openAiModel({ id: "text-embedding-3-small", type: "embedding" })],
  },
];

describe("filterAiFeatures", () => {
  it("returns all rows when q is undefined", () => {
    expect(filterAiFeatures({ rows: sampleRows, q: undefined, t: mockT })).toEqual(sampleRows);
  });

  it("filters by feature name, description or model", () => {
    expect(filterAiFeatures({ rows: sampleRows, q: "assistant", t: mockT })).toHaveLength(1);
    expect(filterAiFeatures({ rows: sampleRows, q: "embedding-3", t: mockT })).toHaveLength(1);
    expect(filterAiFeatures({ rows: sampleRows, q: "none", t: mockT })).toHaveLength(0);
  });
});

describe("sortAiFeatures", () => {
  it("sorts by feature name", () => {
    const asc = sortAiFeatures({ rows: sampleRows, sort: "feature", direction: "asc", t: mockT });
    expect(asc[0]?.setting.id).toBe("assistant.chat");

    const desc = sortAiFeatures({ rows: sampleRows, sort: "feature", direction: "desc", t: mockT });
    expect(desc[0]?.setting.id).toBe("search.embedding");
  });

  it("sorts by model", () => {
    const asc = sortAiFeatures({ rows: sampleRows, sort: "model", direction: "asc", t: mockT });
    expect(asc[0]?.setting.modelId).toBe("gpt-6-luna");

    const desc = sortAiFeatures({ rows: sampleRows, sort: "model", direction: "desc", t: mockT });
    expect(desc[0]?.setting.modelId).toBe("text-embedding-3-small");
  });
});
