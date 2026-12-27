import { describe, expect, it } from "vitest";
import { isWebHost } from "./host-routing";

const webUrl = "https://www.heybibi.se";

describe("isWebHost", () => {
  it("matches only the app's own host", () => {
    expect(isWebHost({ host: "WWW.HeyBibi.se", webUrl })).toBe(true);
    expect(isWebHost({ host: "heybibi.se", webUrl })).toBe(false);
    expect(isWebHost({ host: "mcp.heybibi.se", webUrl })).toBe(false);
  });
});
