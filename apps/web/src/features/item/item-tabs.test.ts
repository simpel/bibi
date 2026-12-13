import { describe, expect, it } from "vitest";
import { ITEM_TABS, pickItemTab } from "./item-tabs";

describe("pickItemTab", () => {
  it.each([
    ["layouts", "structure"],
    ["contents", "structure"],
    ["resources", "structure"],
    ["occupancy", "availability"],
    ["hours", "availability"],
    ["danger", "details"],
  ])("sends the old %s tab to %s", (value, expected) => {
    expect(pickItemTab({ value, available: ITEM_TABS })).toBe(expected);
  });

  it("falls back to the first tab the item has", () => {
    expect(pickItemTab({ value: "hours", available: ["details", "structure"] })).toBe("details");
  });
});
