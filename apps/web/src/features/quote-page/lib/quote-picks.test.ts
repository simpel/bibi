import type { PublicQuoteDto, PublicQuoteLine } from "@bibi/core/schemas";
import { describe, expect, it } from "vitest";
import { chosenLineIds, pickedTotals, quoteBlocks } from "./quote-picks";

const line = ({
  over,
}: {
  over: Partial<PublicQuoteLine> & { lineId: string };
}): PublicQuoteLine => ({
  name: over.lineId,
  quantity: 1,
  unitPriceMinor: 1000,
  discountPercent: 0,
  vatRatePercent: 25,
  totalExclVatMinor: 1000,
  totalInclVatMinor: 1250,
  role: null,
  subLine: false,
  inTotal: true,
  alternativeGroupId: null,
  ...over,
});

const lines: PublicQuoteLine[] = [
  line({ over: { lineId: "room" } }),
  line({ over: { lineId: "plated", alternativeGroupId: "g1", inTotal: true } }),
  line({ over: { lineId: "plated-wine", subLine: true, inTotal: false } }),
  line({
    over: {
      lineId: "buffet",
      alternativeGroupId: "g1",
      inTotal: false,
      totalExclVatMinor: 2000,
      totalInclVatMinor: 2500,
    },
  }),
  line({ over: { lineId: "coffee" } }),
];
const groups: PublicQuoteDto["groups"] = [
  { id: "g1", name: "Lunch", chosen: false, optionLineIds: ["plated", "buffet"] },
];
const totals = {
  totalExclVatMinor: 3000,
  vatMinor: 750,
  totalInclVatMinor: 3750,
  totalIsFrom: true,
  deductions: [],
  amountDueMinor: 3750,
};

describe("quoteBlocks", () => {
  it("collapses an open group's options at its first option with their sub-lines", () => {
    const blocks = quoteBlocks({ lines, groups });
    expect(blocks.map((block) => block.type)).toEqual(["line", "group", "line"]);
    const group = blocks[1];
    if (group?.type !== "group") throw new Error("expected a group");
    expect(group.options.map(({ line: option }) => option.lineId)).toEqual(["plated", "buffet"]);
    expect(group.options[0]?.subLines.map(({ lineId }) => lineId)).toEqual(["plated-wine"]);
  });

  it("lists a chosen group's lines as plain lines", () => {
    const chosen = groups.map((group) => ({ ...group, chosen: true }));
    expect(quoteBlocks({ lines, groups: chosen }).every((block) => block.type === "line")).toBe(
      true,
    );
  });
});

describe("pickedTotals", () => {
  it("keeps the stored totals and 'from' until every open group has a pick", () => {
    const result = pickedTotals({ lines, groups, totals, picks: {} });
    expect(result).toMatchObject({ totalExclVatMinor: 3000, totalIsFrom: true });
  });

  it("swaps the counted option for the picked one", () => {
    const result = pickedTotals({ lines, groups, totals, picks: { g1: "buffet" } });
    expect(result).toEqual({
      totalExclVatMinor: 4000,
      vatMinor: 1000,
      totalInclVatMinor: 5000,
      totalIsFrom: false,
    });
  });

  it("is unchanged when the counted option is picked", () => {
    const result = pickedTotals({ lines, groups, totals, picks: { g1: "plated" } });
    expect(result.totalExclVatMinor).toBe(3000);
    expect(result.totalIsFrom).toBe(false);
  });
});

describe("chosenLineIds", () => {
  it("is null while a group is undecided, else the picks in group order", () => {
    expect(chosenLineIds({ groups, picks: {} })).toBeNull();
    expect(chosenLineIds({ groups, picks: { g1: "buffet" } })).toEqual(["buffet"]);
  });
});
