import { describe, expect, it } from "vitest";
import { call, connect, testContext } from "./helpers";

type Step = { key: string; mark: string | null };

describe("cross-organization isolation: setup checklist", () => {
  it("never shows one organization's marks in another", async () => {
    const actor = { type: "user" as const, userId: `user_isolation_setup_${Date.now()}` };
    const a = await connect({ context: testContext({ actor }) });
    const b = await connect({ context: testContext({ actor }) });

    for (const [name, args] of [
      ["setupChecklist_markStep", { step: "statuses", mark: "DONE" }],
      ["setupChecklist_markStep", { step: "assistant", mark: "SKIPPED" }],
      ["setupChecklist_setHidden", { hidden: true }],
    ] as const) {
      const marked = await call({ client: a, name, args });
      expect(marked.isError, JSON.stringify(marked.data)).toBe(false);
    }

    const theirs = await call({ client: b, name: "setupChecklist_get", args: {} });
    expect(theirs.isError, JSON.stringify(theirs.data)).toBe(false);
    expect(theirs.data.hidden).toBe(false);
    const marks = (theirs.data.steps as Step[]).filter((step) => step.mark !== null);
    expect(marks).toEqual([]);
  });
});
