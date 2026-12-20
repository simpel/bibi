import { verifyJwsAccessToken } from "@better-auth/core/oauth2";
import { ok, type Result } from "@bibi/core";
import { z } from "zod";
import { getAuth } from "../get-auth";
import { ORG_CLAIM } from "../plugins/mcp";
import { mcpResourceUrl } from "../urls";
import { unauthenticated } from "./errors";

const ClaimsSchema = z.object({
  sub: z.string().min(1),
  azp: z.string().min(1),
  iat: z.number(),
  [ORG_CLAIM]: z.string().min(1).optional(),
  cnf: z.unknown().optional(),
});

export type AccessTokenClaims = {
  userId: string;
  clientId: string;
  issuedAt: number;
  organizationId: string | undefined;
};

const jwksCacheKey = {};

const verify = async ({ token }: { token: string }): Promise<unknown> => {
  const auth = getAuth();
  const { baseURL } = await auth.$context;
  return verifyJwsAccessToken(token, {
    jwksFetch: () => auth.api.getJwks(),
    jwksCacheKey,
    verifyOptions: { issuer: baseURL, audience: mcpResourceUrl() },
  }).catch(() => null);
};

export type ReadAccessTokenClaimsInput = { token: string };

/** Verifies an OAuth access token (JWT from the MCP plugin, audience = MCP resource). */
export async function readAccessTokenClaims({
  token,
}: ReadAccessTokenClaimsInput): Promise<Result<AccessTokenClaims>> {
  const claims = ClaimsSchema.safeParse(await verify({ token }));
  if (!claims.success) return unauthenticated({ message: "Invalid or expired access token" });
  const { sub, azp, iat, cnf, [ORG_CLAIM]: organizationId } = claims.data;
  if (cnf !== undefined) return unauthenticated({ message: "DPoP-bound tokens are not supported" });
  return ok({ value: { userId: sub, clientId: azp, issuedAt: iat, organizationId } });
}
