import { beforeAll, describe, expect, it, vi } from "vitest";
import { clearTokenCache } from "../src/first-party/token-cache";
import { getFirstPartyAccessToken } from "../src/index";
import { codeOf, createOrg, signUp } from "./helpers";
import { registerWebClient } from "./web-client";

// A client id of this file's own: files run in parallel and share the database, so the shared
// first-party client must never point elsewhere, even for a moment. Files are isolated, so this
// env value (read lazily by getEnv) stays in this file.
vi.hoisted(() => {
  process.env.WEB_OAUTH_CLIENT_ID = "bibi-web-test-elsewhere";
});

beforeAll(() =>
  registerWebClient({
    redirectUris: ["https://elsewhere.example.test/api/assistant/oauth/callback"],
  }),
);

describe("getFirstPartyAccessToken (assistant, misregistered)", () => {
  it("fails INTERNAL, not sign-in, when the client is registered for another origin", async () => {
    clearTokenCache();
    const user = await signUp();
    const organizationId = await createOrg({ headers: user.headers });
    const result = await getFirstPartyAccessToken({
      client: "assistant",
      headers: user.headers,
      caller: { userId: user.userId, organizationId },
    });
    expect(codeOf({ result })).toBe("INTERNAL");
  });
});
