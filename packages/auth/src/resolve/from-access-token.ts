import { ok, type Result } from "@bibi/core";
import { clientAllowsAiActor } from "../first-party/clients";
import { readAccessTokenClaims } from "./access-token-claims";
import { forbidden, unauthenticated } from "./errors";
import { isGrantRevoked } from "./grant-revocation";
import { loadMembership, memberAccess } from "./membership";
import type { Principal } from "./principal";

export type FromAccessTokenInput = { token: string };

/**
 * OAuth access token (JWT from the MCP plugin, audience = MCP resource) → user + granted org.
 * Tokens issued before an `oauthGrant.revoke` for the same user, client and org are rejected.
 */
export async function principalFromAccessToken({
  token,
}: FromAccessTokenInput): Promise<Result<Principal>> {
  const claims = await readAccessTokenClaims({ token });
  if (!claims.ok) return claims;
  const { userId, clientId, issuedAt, organizationId } = claims.value;
  if (!organizationId)
    return forbidden({ message: "Access token is not bound to an organization" });
  if (await isGrantRevoked({ organizationId, userId, clientId, issuedAt })) {
    return unauthenticated({ message: "Access was revoked for this client" });
  }
  const membership = await loadMembership({ userId, organizationId });
  // Only registry clients flagged `allowsAiActor` (the assistant) may act as the AI actor.
  const aiAllowed = clientAllowsAiActor({ clientId });
  return ok({ value: { userId, organizationId, ...memberAccess({ membership }), aiAllowed } });
}
