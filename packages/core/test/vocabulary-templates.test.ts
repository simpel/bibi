import { describe, expect, it } from "vitest";
import {
  execute,
  getVocabularyTemplate,
  importVocabularyTemplate,
  listVocabularyTemplates,
  VOCABULARY_TEMPLATE_KEYS,
} from "../src/index";
import { testContext, unwrap } from "./helpers";

describe("ready-made lists (ADR 0021)", () => {
  it("has a template for every key, with a unique name and distinct values", () => {
    const summaries = listVocabularyTemplates();
    expect(summaries.map((summary) => summary.key)).toEqual([...VOCABULARY_TEMPLATE_KEYS]);
    expect(new Set(summaries.map((summary) => summary.name)).size).toBe(summaries.length);
    for (const key of VOCABULARY_TEMPLATE_KEYS) {
      const { key: own, values } = getVocabularyTemplate({ key });
      expect(own).toBe(key);
      expect(new Set(values).size).toBe(values.length);
    }
  });

  it("imports every template as an ordinary list", async () => {
    const context = testContext();
    for (const key of VOCABULARY_TEMPLATE_KEYS) {
      const template = getVocabularyTemplate({ key });
      const list = unwrap({
        result: await execute({
          operation: importVocabularyTemplate,
          input: { template: key },
          context,
        }),
      });
      expect(list.name).toBe(template.name);
      expect(list.values.map((value) => value.name)).toEqual([...template.values]);
    }
  });
});
