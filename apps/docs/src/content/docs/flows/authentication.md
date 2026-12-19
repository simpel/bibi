---
title: Authentication and tenancy
description: How session, API key and OAuth credentials resolve to an organization-scoped execute context, including the assistant's first-party token.
sidebar:
  order: 3
---

- Better Auth with the organization plugin (tenancy), the API key plugin, and the MCP/OAuth 2.1 plugin. Web sign-in is magic link only.
- `resolveExecuteContext` (`packages/auth/src/resolve/resolve-execute-context.ts`) is the only caller lookup for web, GraphQL, REST and MCP. Credential order: API key, then OAuth bearer token, then session cookie.
- The organization comes from the credential: `session.activeOrganizationId`, the API key's `referenceId`, or the token's `bibi_org` claim. The role preset and overrides are read live from the database on every call.
- The resulting `ExecuteContext` carries a `scopedDb` pinned to that organization, so business code cannot query across tenants.

## Resolution overview

```mermaid
flowchart TD
    H["Request headers"] --> RC{"Credential kind"}
    RC -->|"x-api-key or Bearer bib_"| K["principalFromApiKey"]
    RC -->|"Bearer JWT"| T["principalFromAccessToken"]
    RC -->|"session cookie"| S["principalFromSession"]
    K --> P["Principal: org, roles, permissions, scopes"]
    T --> P
    S --> P
    P --> M{"roles is null?"}
    M -->|"yes"| F["FORBIDDEN: not a member"]
    M -->|"no"| A["buildActor"]
    A --> C["createExecuteContext with scopedDb"]
```

## Session cookie

```mermaid
sequenceDiagram
    participant B as Browser
    participant W as Web app
    participant BA as Better Auth
    participant R as resolveExecuteContext
    participant DB as Postgres

    B->>W: request /:locale/:org/... with cookie
    W->>BA: getSession and listOrganizations
    W->>BA: setActiveOrganization when the slug differs
    W->>R: resolveExecuteContext({ headers, session })
    R->>DB: member row (role)
    R->>DB: PermissionOverride and RecordScopeOverride
    R-->>W: ExecuteContext (actor user, credential session)
```

## API key

```mermaid
sequenceDiagram
    participant C as REST, GraphQL or MCP client
    participant R as resolveExecuteContext
    participant BA as Better Auth verifyApiKey
    participant DB as Postgres

    C->>R: x-api-key or Authorization Bearer bib_...
    R->>BA: verifyApiKey({ key })
    BA-->>R: key row (referenceId, metadata) or invalid
    R->>R: metadata role and createdBy parsed
    R->>DB: overrides for subject API_KEY
    R-->>C: ExecuteContext (actor apiKey, userId null)
```

## OAuth for MCP and the assistant

```mermaid
sequenceDiagram
    participant Ch as Chat handler (packages/ai)
    participant FP as getFirstPartyAccessToken
    participant BA as Better Auth (in-process)
    participant M as MCP handler at /mcp
    participant R as resolveExecuteContext

    Ch->>FP: client assistant, session headers
    FP->>BA: authorize (cookie only) with PKCE
    BA-->>FP: code
    FP->>BA: /oauth2/token
    BA-->>FP: JWT (azp assistant, bibi_org)
    Ch->>M: tools call with Bearer JWT, x-bibi-actor ai, x-bibi-conversation-id
    M->>R: resolveExecuteContext({ headers })
    R->>R: verify JWT, audience, grant revocation
    R->>R: AI actor only if client allowsAiActor
    R-->>M: ExecuteContext (actor ai, credential accessToken)
```

## Steps

1. **Credential.** The caller sends a session cookie, an API key (`x-api-key` or `Authorization: Bearer bib_...`) or an OAuth JWT. `packages/auth/CLAUDE.md` documents the order.
2. **Session** (`resolve/from-session.ts`). Missing session is `UNAUTHENTICATED`; no `activeOrganizationId` is `FORBIDDEN`. The web proxy keeps the active organization in step with the URL slug (`apps/web/src/server/sync-active-organization.ts`, ADR 0062). The role and permissions come from `loadMembership` (`resolve/membership.ts`).
3. **API key** (`resolve/from-api-key.ts`). `verifyApiKey` gives the key row. The key belongs to the organization (`referenceId`), acts with its own preset from `metadata.role` plus its own overrides, and has `userId: null`. Revoked, expired and unknown keys are `UNAUTHENTICATED`. Keys are issued and revoked only by core `apiKey.*` operations (ADR 0050).
4. **OAuth token** (`resolve/from-access-token.ts`). The JWT is verified against the JWKS with issuer and audience `<MCP_ORIGIN>/mcp`. Claims `sub`, `azp`, `iat` and `bibi_org` are required. DPoP-bound tokens are refused, and a token issued before an `OauthGrantRevocation` for the same user, client and organization is `UNAUTHENTICATED` (`resolve/grant-revocation.ts`).
5. **Membership and permissions.** `roles === null` (not a member) gives `FORBIDDEN`. Otherwise preset plus overrides resolve through core `resolveSubjectAccess` into `permissions` and record `scopes`. See [Permissions](/flows/permissions/).
6. **Actor.** `buildActor` (`resolve/ai-actor.ts`) yields `apiKey`, `user` or `ai`. `x-bibi-actor: ai` plus `x-bibi-conversation-id` is honoured only for OAuth tokens of a client with `allowsAiActor` (today `assistant`, in `first-party/clients.ts`). Any other credential asking for it gets `FORBIDDEN`, never a silent downgrade to `user`.
7. **Scoped db.** `createExecuteContext` (`packages/core/src/operations/context.ts`) builds `scopedDb({ organizationId, actorId })` from `@bibi/db`. It forces `organizationId` on reads and writes, rejects models not listed as org-scoped, and stamps the actor as author. Business code never calls `getDb()`.
8. **Assistant token.** `getFirstPartyAccessToken` (`packages/auth/src/first-party/`) runs authorization code with PKCE in-process through `getAuth().handler`. The `assistant` client is created by `provisionAssistantClient` (`@bibi/auth/provision`): the worker runs it on start when `WEB_OAUTH_CLIENT_ID` is set, and `pnpm --filter @bibi/web provision:oauth` runs it locally. `packages/ai/src/mcp/connect-mcp.ts` forwards `x-request-id`, the AI actor header and the conversation id. Approval confirmation is sent with the user's own token and without the AI header (`packages/ai/src/approval/confirm-approval.ts`).
9. **Platform context.** `resolvePlatformContext` (`packages/auth/src/platform/resolve-platform-context.ts`) accepts a session cookie only, reads `user.role` live, and denies impersonated sessions. API keys and OAuth tokens get `FORBIDDEN`.

## Related

- ADR 0004 – Multi-tenancy with the Better Auth organization plugin
- ADR 0005 – Authentication
- ADR 0015 – Superadmin
- ADR 0050 – Permission presets and per-user overrides
- ADR 0062 – Organization in the URL
- ADR 0104 – MCP is served by the web app
- `packages/auth/CLAUDE.md`, `packages/db/CLAUDE.md`, `apps/mcp/CLAUDE.md`
