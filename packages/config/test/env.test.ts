import { describe, expect, it } from "vitest";
import { parseEnv } from "../src/env";

const base = {
  DATABASE_URL: "postgresql://bibi:bibi@localhost:5432/bibi",
  BETTER_AUTH_SECRET: "x".repeat(32),
  BETTER_AUTH_URL: "http://localhost:3330",
};

describe("parseEnv", () => {
  it("falls back to the defaults when SMTP_URL and MAIL_FROM are unset", () => {
    const env = parseEnv({ source: base });
    expect(env.SMTP_URL).toBe("smtp://localhost:1025");
    expect(env.MAIL_FROM).toBe("Bibi <no-reply@bibi.local>");
  });

  it("treats empty SMTP_URL and MAIL_FROM as unset", () => {
    const env = parseEnv({ source: { ...base, SMTP_URL: "", MAIL_FROM: "" } });
    expect(env.SMTP_URL).toBe("smtp://localhost:1025");
    expect(env.MAIL_FROM).toBe("Bibi <no-reply@bibi.local>");
  });

  it("serves MCP from the web app's URL unless MCP_ORIGIN names its own host", () => {
    const web = { ...base, WEB_ORIGIN: "https://heybibi.se" };
    expect(parseEnv({ source: web }).MCP_ORIGIN).toBe("https://heybibi.se");
    expect(parseEnv({ source: { ...web, MCP_ORIGIN: "" } }).MCP_ORIGIN).toBe("https://heybibi.se");
    expect(parseEnv({ source: { ...web, MCP_ORIGIN: "https://mcp.heybibi.se" } }).MCP_ORIGIN).toBe(
      "https://mcp.heybibi.se",
    );
  });

  it("reads REDIRECT_HOSTS as a lowercased host list, empty when unset", () => {
    expect(parseEnv({ source: base }).REDIRECT_HOSTS).toEqual([]);
    expect(parseEnv({ source: { ...base, REDIRECT_HOSTS: "" } }).REDIRECT_HOSTS).toEqual([]);
    const hosts = " App.heybibi.se, www.heybibi.se ,,heybibi.tech:8443";
    expect(parseEnv({ source: { ...base, REDIRECT_HOSTS: hosts } }).REDIRECT_HOSTS).toEqual([
      "app.heybibi.se",
      "www.heybibi.se",
      "heybibi.tech:8443",
    ]);
  });

  it("rejects a redirect host with a scheme or one that is WEB_ORIGIN's own host", () => {
    const web = { ...base, WEB_ORIGIN: "https://heybibi.se" };
    expect(() =>
      parseEnv({ source: { ...web, REDIRECT_HOSTS: "https://app.heybibi.se" } }),
    ).toThrow();
    expect(() =>
      parseEnv({ source: { ...web, REDIRECT_HOSTS: "app.heybibi.se,heybibi.se" } }),
    ).toThrow();
  });

  it("treats empty optional and defaulted vars as unset", () => {
    const env = parseEnv({
      source: { ...base, MAIL_PROVIDER: "", MAIL_INBOUND_DOMAIN: "", WEB_OAUTH_CLIENT_ID: "" },
    });
    expect(env.MAIL_PROVIDER).toBe("smtp");
    expect(env.MAIL_INBOUND_DOMAIN).toBeUndefined();
    expect(env.WEB_OAUTH_CLIENT_ID).toBeUndefined();
  });

  it("keeps explicit values and still requires the Resend key", () => {
    expect(parseEnv({ source: { ...base, SMTP_URL: "smtp://mail:25" } }).SMTP_URL).toBe(
      "smtp://mail:25",
    );
    expect(() =>
      parseEnv({ source: { ...base, MAIL_PROVIDER: "resend", RESEND_API_KEY: "" } }),
    ).toThrow();
  });
});

describe("parseEnv storage", () => {
  it("defaults to the disk driver", () => {
    const env = parseEnv({ source: base });
    expect(env.STORAGE_DRIVER).toBe("disk");
    expect(env.STORAGE_DISK_DIR).toBe("./.storage");
  });

  it("requires the S3 settings when STORAGE_DRIVER=s3", () => {
    expect(() => parseEnv({ source: { ...base, STORAGE_DRIVER: "s3" } })).toThrow(/S3_BUCKET/);
  });

  it("has no Visma hosts in code and requires them with the Visma client", () => {
    const client = { VISMA_CLIENT_ID: "id", VISMA_CLIENT_SECRET: "secret" };
    expect(parseEnv({ source: base }).VISMA_IDENTITY_BASE_URL).toBeUndefined();
    expect(() => parseEnv({ source: { ...base, ...client } })).toThrow(/VISMA_IDENTITY_BASE_URL/);
    const hosts = {
      VISMA_IDENTITY_BASE_URL: "https://identity.vismaonline.com",
      VISMA_API_BASE_URL: "https://eaccountingapi.vismaonline.com",
    };
    expect(parseEnv({ source: { ...base, ...hosts } }).VISMA_CLIENT_ID).toBeUndefined();
    expect(parseEnv({ source: { ...base, ...client, ...hosts } }).VISMA_API_BASE_URL).toBe(
      hosts.VISMA_API_BASE_URL,
    );
  });

  it("requires the Fortnox and Stripe hosts with their credentials, and has no Swish default", () => {
    const fortnox = { FORTNOX_CLIENT_ID: "id", FORTNOX_CLIENT_SECRET: "secret" };
    expect(() => parseEnv({ source: { ...base, ...fortnox } })).toThrow(/FORTNOX_API_BASE_URL/);
    const stripe = { STRIPE_SECRET_KEY: "sk_test_x" };
    expect(() => parseEnv({ source: { ...base, ...stripe } })).toThrow(/STRIPE_API_BASE_URL/);
    const env = parseEnv({ source: base });
    expect(env.STRIPE_API_BASE_URL).toBeUndefined();
    expect(env.SWISH_API_BASE_URL).toBeUndefined();
  });

  it("leaves Turnstile off when unset and wants its keys together with the origin", () => {
    expect(
      parseEnv({ source: { ...base, TURNSTILE_SITE_KEY: "" } }).TURNSTILE_SITE_KEY,
    ).toBeUndefined();
    expect(() => parseEnv({ source: { ...base, TURNSTILE_SITE_KEY: "site" } })).toThrow(
      /TURNSTILE_SECRET_KEY/,
    );
    const keys = { TURNSTILE_SITE_KEY: "site", TURNSTILE_SECRET_KEY: "secret" };
    expect(() => parseEnv({ source: { ...base, ...keys } })).toThrow(/TURNSTILE_ORIGIN/);
    const origin = { TURNSTILE_ORIGIN: "https://challenges.cloudflare.com" };
    expect(parseEnv({ source: { ...base, ...keys, ...origin } }).TURNSTILE_SECRET_KEY).toBe(
      "secret",
    );
  });

  it("leaves analytics off when unset and wants the Umami origin and website id together", () => {
    expect(parseEnv({ source: { ...base, UMAMI_ORIGIN: "" } }).UMAMI_ORIGIN).toBeUndefined();
    expect(() =>
      parseEnv({ source: { ...base, UMAMI_ORIGIN: "https://stats.heybibi.se" } }),
    ).toThrow(/UMAMI_WEBSITE_ID/);
    expect(() => parseEnv({ source: { ...base, UMAMI_WEBSITE_ID: "site" } })).toThrow(
      /UMAMI_WEBSITE_ID/,
    );
    const both = { UMAMI_ORIGIN: "https://stats.heybibi.se", UMAMI_WEBSITE_ID: "site" };
    expect(parseEnv({ source: { ...base, ...both } }).UMAMI_WEBSITE_ID).toBe("site");
    expect(() =>
      parseEnv({ source: { ...base, ...both, UMAMI_ORIGIN: "https://stats.heybibi.se/api" } }),
    ).toThrow(/origin/);
  });

  it("rejects an origin with a path or trailing slash", () => {
    for (const value of ["https://mcp.heybibi.se/mcp", "https://heybibi.se/"]) {
      expect(() => parseEnv({ source: { ...base, MCP_ORIGIN: value } })).toThrow();
      expect(() => parseEnv({ source: { ...base, WEB_ORIGIN: value } })).toThrow();
    }
  });
});
