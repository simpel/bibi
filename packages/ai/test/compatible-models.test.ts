import { AI_FEATURES } from "@bibi/core";
import { describe, expect, it } from "vitest";
import { AI_MODELS, listCompatibleModels } from "../src/index";

const ids = async ({ feature }: { feature: (typeof AI_FEATURES)[number]["id"] }) =>
  (await listCompatibleModels({ feature })).map((model) => model.id);

describe("listCompatibleModels", () => {
  it("offers the text deployment for every language feature", async () => {
    for (const feature of AI_FEATURES.filter((entry) => entry.modelType === "language")) {
      expect(await ids({ feature: feature.id })).toEqual([AI_MODELS.text]);
    }
  });

  it("offers only the 1536-dimension embedding deployment for search", async () => {
    expect(await ids({ feature: "search.embedding" })).toEqual([AI_MODELS.embedding]);
  });

  it("lists OpenAI models by name", async () => {
    const models = await listCompatibleModels({ feature: "assistant.chat" });
    expect(models[0]).toMatchObject({ provider: "openai", name: AI_MODELS.text });
  });
});
