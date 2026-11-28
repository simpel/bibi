import { getEnv } from "@bibi/config";
import { getDb } from "@bibi/db";
import { createId } from "@paralleldrive/cuid2";
import { getAuth, linkMcpResource } from "../src/index";

type RegisterWebClientInput = { redirectUris?: string[] };

/**
 * The first-party client (`WEB_OAUTH_CLIENT_ID`) as `provision:oauth` creates it, assistant
 * redirect URI added. The row is shared by every test file running at the same time: pass other
 * `redirectUris` only under a client id of the file's own.
 */
export async function registerWebClient({
  redirectUris,
}: RegisterWebClientInput = {}): Promise<void> {
  // Auth init seeds the MCP resource row that the client link below references.
  await getAuth().$context;
  const db = getDb();
  const clientId = getEnv().WEB_OAUTH_CLIENT_ID ?? "";
  const uris = redirectUris ?? [
    new URL("/api/assistant/oauth/callback", getEnv().WEB_ORIGIN).toString(),
    "http://localhost:3330/oauth/callback",
  ];
  const now = new Date();
  await db.oauthClient.upsert({
    where: { clientId },
    update: { redirectUris: uris },
    create: {
      id: createId(),
      clientId,
      name: clientId,
      redirectUris: uris,
      tokenEndpointAuthMethod: "none",
      grantTypes: ["authorization_code", "refresh_token"],
      responseTypes: ["code"],
      scopes: ["openid", "profile", "email", "offline_access"],
      skipConsent: true,
      requirePKCE: true,
      createdAt: now,
      updatedAt: now,
    },
  });
  await linkMcpResource({ db, clientId });
}
