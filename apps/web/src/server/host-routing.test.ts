import { describe, expect, it } from "vitest";
import { isWebHost, resolveHostAction } from "./host-routing";

const redirectHosts = ["app.heybibi.se", "www.heybibi.se", "heybibi.tech", "www.heybibi.tech"];
const webUrl = "https://heybibi.se";
type AtInput = { host: string; pathname: string; search?: string };
const at = ({ host, pathname, search = "" }: AtInput) =>
  resolveHostAction({ host, pathname, search, redirectHosts, webUrl });

describe("resolveHostAction", () => {
  it("does nothing without redirect hosts", () => {
    const action = resolveHostAction({
      host: "localhost:3330",
      pathname: "/",
      search: "",
      redirectHosts: [],
      webUrl: "http://localhost:3330",
    });
    expect(action).toEqual({ type: "pass" });
  });

  it("leaves the app host untouched, front page and app pages alike", () => {
    expect(at({ host: "heybibi.se", pathname: "/" })).toEqual({ type: "pass" });
    expect(at({ host: "heybibi.se", pathname: "/sv/acme/pipeline" })).toEqual({ type: "pass" });
    expect(at({ host: "heybibi.se", pathname: "/pay/abc" })).toEqual({ type: "pass" });
  });

  it("sends the old app host to the same path on the app host", () => {
    expect(at({ host: "app.heybibi.se", pathname: "/pay/abc", search: "?a=1" })).toEqual({
      type: "redirect",
      url: "https://heybibi.se/pay/abc?a=1",
    });
    expect(at({ host: "app.heybibi.se", pathname: "/sv/acme/pipeline" })).toEqual({
      type: "redirect",
      url: "https://heybibi.se/sv/acme/pipeline",
    });
  });

  it("sends www and the redirect domain to the app host", () => {
    for (const host of ["www.heybibi.se", "heybibi.tech", "www.heybibi.tech"]) {
      expect(at({ host, pathname: "/sv", search: "?a=1" })).toEqual({
        type: "redirect",
        url: "https://heybibi.se/sv?a=1",
      });
    }
  });

  it("leaves unlisted hosts alone", () => {
    expect(at({ host: "web:3330", pathname: "/sv" })).toEqual({ type: "pass" });
  });

  it("compares hosts case-insensitively", () => {
    expect(at({ host: "App.HeyBibi.SE", pathname: "/" })).toEqual({
      type: "redirect",
      url: "https://heybibi.se/",
    });
  });
});

describe("isWebHost", () => {
  it("matches only the app's own host", () => {
    expect(isWebHost({ host: "HeyBibi.se", webUrl })).toBe(true);
    expect(isWebHost({ host: "app.heybibi.se", webUrl })).toBe(false);
  });
});
