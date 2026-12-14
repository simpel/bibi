import { describe, expect, it } from "vitest";
import { ORDER_TABS, pickOrderTab } from "./order-tabs";

describe("pickOrderTab", () => {
  it("opens the tab the URL names", () => {
    expect(pickOrderTab({ value: "work", available: ORDER_TABS })).toBe("work");
  });

  it.each([
    ["customer", "details"],
    ["danger", "details"],
    ["tasks", "work"],
    ["run-sheets", "work"],
    ["comments", "conversation"],
    ["messages", "conversation"],
    ["activity", "conversation"],
  ])("sends the old %s tab to %s", (value, expected) => {
    expect(pickOrderTab({ value, available: ORDER_TABS })).toBe(expected);
  });

  it("falls back to the first tab the caller can see", () => {
    expect(pickOrderTab({ value: "work", available: ["money", "details"] })).toBe("money");
    expect(pickOrderTab({ value: undefined, available: ["money", "details"] })).toBe("money");
  });
});
