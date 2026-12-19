import {
  createPlatformContext,
  ok,
  type PlatformContext,
  type Result,
  SUPERADMIN_ROLE,
} from "@bibi/core";
import { clientAllowsAiActor } from "../first-party/clients";
import { readAccessTokenClaims } from "../resolve/access-token-claims";
import { ACTOR_HEADER } from "../resolve/ai-actor";
import { forbidden } from "../resolve/errors";
import { isGrantRevoked } from "../resolve/grant-revocation";
import { readCredential } from "../resolve/read-credential";
import { isPlatformAdmin } from "./is-platform-admin";

export type ResolvePlatformMcpContextInput = { headers: Headers };

const deny = ({ reason }: { reason: string }) =>
  forbidden({ message: `Not a platform caller: ${reason}` });

/**
 * Platform caller for the read-only platform tools on MCP (ADR 0126). Only an OAuth access token
 * for the MCP resource whose user is a superadmin (read live, not banned) and whose grant is not
 * revoked. API keys, session cookies, the assistant's client and AI-actor requests are refused.
 * Silent: most MCP callers are not superadmins, so a refusal is the normal case, not a warning.
 */
export async function resolvePlatformMcpContext({
  headers,
}: ResolvePlatformMcpContextInput): Promise<Result<PlatformContext>> {
  const credential = readCredential({ headers });
  if (credential.kind !== "accessToken") return deny({ reason: "notAccessToken" });
  const requested = headers.get(ACTOR_HEADER);
  if (requested !== null && requested !== "user") return deny({ reason: "aiActor" });
  const claims = await readAccessTokenClaims({ token: credential.token });
  if (!claims.ok) return claims;
  const { userId, clientId, issuedAt, organizationId } = claims.value;
  if (clientAllowsAiActor({ clientId })) return deny({ reason: "assistantClient" });
  if (!organizationId) return deny({ reason: "noOrganization" });
  if (await isGrantRevoked({ organizationId, userId, clientId, issuedAt })) {
    return deny({ reason: "revoked" });
  }
  if (!(await isPlatformAdmin({ userId }))) return deny({ reason: "notAdmin" });
  return ok({
    value: createPlatformContext({
      actor: { type: "user", userId },
      platformRole: SUPERADMIN_ROLE,
    }),
  });
}
