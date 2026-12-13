import type { Db } from "@bibi/db";
import { createId } from "@paralleldrive/cuid2";
import { OAUTH_SCOPES } from "../oauth-scopes";
import { mcpResourceUrl } from "../urls";

export type LinkMcpResourceInput = { db: Db; clientId: string };

/**
 * Registers the MCP resource (`${MCP_ORIGIN}/mcp`, ADR 0104) if missing and links the client to it, so
 * the client's tokens are audience-bound to MCP. Idempotent. Used by `provision:oauth` and tests.
 */
export async function linkMcpResource({ db, clientId }: LinkMcpResourceInput): Promise<void> {
  const resourceId = mcpResourceUrl();
  const now = new Date();
  // ON CONFLICT DO NOTHING: concurrent callers (parallel test files, two provisioners) cannot race.
  await db.oauthResource.createMany({
    data: {
      id: createId(),
      identifier: resourceId,
      name: "Bibi MCP",
      allowedScopes: OAUTH_SCOPES,
      createdAt: now,
      updatedAt: now,
    },
    skipDuplicates: true,
  });
  await db.oauthClientResource.createMany({
    data: { id: createId(), clientId, resourceId, createdAt: now },
    skipDuplicates: true,
  });
}
