---
title: Surface parity
description: How one core operation is exposed through web, GraphQL, REST with OpenAPI and MCP, and how CI enforces it.
sidebar:
  order: 2
---

- A capability is defined once as an operation in `packages/core` (Zod input and output, permission, handler). Each surface derives its endpoints or tools from that definition.
- Every operation must exist in web, GraphQL, REST and MCP, and every entity must be readable through graph, REST and MCP. Tests fail otherwise.
- Adapters hold no logic: they map the operation to their protocol and call `execute`.
- Exceptions: platform operations (`packages/core/src/platform/`, ADR 0015) exist only in the web app's superadmin area (`/mothership`), and `systemOnly` operations are never registered on any surface.

## Flowchart

```mermaid
flowchart TD
    OP["Core operation: defineOperation (venue.create)"]
    REG["createCoreOperations and registerOperations"]
    OP --> REG
    REG --> WEB["Web: server action to runOperation"]
    REG --> GQL["GraphQL: mutationFromOperation / fieldFromOperation"]
    REG --> REST["REST: restRoute to compileRoutes"]
    REG --> MCP["MCP: mcpTool to createOperationTool"]
    REST --> OAPI["OpenAPI 3.1 at /api/v1/openapi.json"]
    GQL --> EX["core execute()"]
    REST --> EX
    MCP --> EX
    WEB --> EX
    EX --> TEST{"CI parity tests"}
    TEST -->|"REST, GraphQL, MCP names"| P1["apps/mcp test/parity.test.ts"]
    TEST -->|"web actions or UI_EXEMPT"| P2["apps/web web-surfaces.test.ts"]
```

## Steps

1. **Define.** `defineOperation({ name, kind, input, output, permission, handler, ... })` in `packages/core/src/features/<entity>/operations.ts`. The name is `<entity>.<verb>` and stable on every surface.
2. **Collect.** `createCoreOperations({ embed })` (`packages/core/src/core-operations.ts`) returns every operation and throws if a `systemOnly` one is among them. `registerOperations` / `listOperations` / `getOperation` (`packages/core/src/operations/registry.ts`) are the registry adapters generate from.
3. **Web.** A server action in `apps/web/src/features/<entity>/actions.ts` calls `runOperation` and `toActionResult`. `apps/web/src/features/web-surfaces.ts` maps operations to UI routes, and `ui-exempt.ts` lists operations deliberately without UI, each with a reason.
4. **GraphQL.** `packages/graphql/src/features/<entity>/graphql.ts` calls `mutationFromOperation` or `fieldFromOperation` (`schema/from-operation.ts`). Arguments derive from the Zod schema. Every resolver goes through `runOperation` (`schema/run-operation.ts`) and so `execute`. `createGraphqlHandler` adds depth and cost limits and, in production, no introspection.
5. **REST.** `packages/api/src/features/<entity>/rest.ts` declares `restRoute({ operation, method, path })`, registered in `src/routes.ts`. `createRestHandler` compiles routes against the operations, merges path, query and body into the input, and builds the OpenAPI document from the routes and Zod schemas (`src/openapi/`). `GET /api/v1/openapi.json` and `/docs` need no sign-in. The Next route is `apps/web/src/app/api/v1/[...path]/route.ts`.
6. **MCP.** `apps/mcp/src/features/<entity>/mcp.ts` declares `mcpTool({ operation, ... })`, registered in `apps/mcp/src/tools/meta-registry.ts`. `createTools` (`apps/mcp/src/server/create-tools.ts`) generates one tool per operation, named with `.` replaced by `_`. Commands for the AI actor return an `approval_required` proposal. The web app mounts the handler at `/mcp` (ADR 0104).
7. **Parity tests.** `apps/mcp/test/parity.test.ts` asserts that `listRestOperationNames()`, `listGraphqlOperationNames()` and `listMcpOperationNames()` each cover `listOperations()`, that MCP tool names match, and that the AI actor is not served `aiAllowed: false` operations. It also creates and reads each entity in `ENTITIES` (`parity-entities.ts`) through core, GraphQL, REST and MCP and compares the data. `apps/web/src/features/web-surfaces.test.ts` asserts that every operation has a web surface or a `UI_EXEMPT` entry.
8. **CI.** The `test` job in `.github/workflows/ci.yml` runs `turbo run test` in shards against Postgres, which includes these tests. `pnpm check:structure` additionally enforces fixed feature file names (`schema.ts`, `operations.ts`, `graphql.ts`, `rest.ts`, `mcp.ts`).

## Related

- ADR 0003 – Parity architecture
- ADR 0007 – AI-first UX
- ADR 0015 – Superadmin
- ADR 0104 – MCP is served by the web app
- `packages/core/CLAUDE.md`, `packages/graphql/CLAUDE.md`, `packages/api/CLAUDE.md`, `apps/mcp/CLAUDE.md`, `apps/web/CLAUDE.md`
