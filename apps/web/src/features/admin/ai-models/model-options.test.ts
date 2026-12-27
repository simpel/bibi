import type { AiModel } from "@bibi/core/schemas";
import { describe, expect, it } from "vitest";
import { groupByProvider } from "./model-options";

const model = ({ id }: { id: string }): AiModel => ({
  id,
  name: id,
  provider: id.split("/")[0] ?? "",
  type: "language",
  description: null,
  contextWindow: null,
  tags: [],
});

describe("groupByProvider", () => {
  it("keeps catalog order within and across providers", () => {
    const groups = groupByProvider({
      models: [model({ id: "a/1" }), model({ id: "a/2" }), model({ id: "b/1" })],
    });
    expect(groups.map((group) => [group.provider, group.models.length])).toEqual([
      ["a", 2],
      ["b", 1],
    ]);
  });
});
