---
title: Assistant chat and approval
description: How one assistant turn runs, how it reaches the app through its own MCP server, and how a proposed change is approved.
sidebar:
  order: 10
---

- The assistant is an MCP client of Bibi's own MCP server, acting as the signed-in user with an OAuth token. It has no private path into the service layer.
- Every command from the AI actor returns `approval_required` and executes nothing. Only the user's click on the approval card runs it.
- The audit row for an approved change says `actorType=AI`, `approvedBy=<user>` and carries the conversation id.
- Tool results render as cards from a registry in `@bibi/ai`, implemented with `@bibi/ui` in the web app.

## One chat turn

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser (useChat)
    participant W as Web /api/chat
    participant A as "@bibi/ai handler"
    participant C as Core execute
    participant M as MCP /mcp
    participant L as AI Gateway model

    B->>W: POST last user message, conversationId, pageContext
    W->>A: createChatHandler
    A->>A: resolve user (AI actor 403, anonymous 401)
    A->>C: conversation get or create, message list (as user)
    A->>A: mint first-party token (azp = web client)
    A->>M: connect with Bearer token, x-bibi-actor ai, conversation id
    A->>M: tools/list and skill_list
    A->>C: message append USER (as user)
    A->>L: streamText with tools and instructions
    L-->>A: tool call
    A->>M: tools/call
    M-->>A: result or approval_required
    A-->>B: UI message stream (SSE)
    A->>M: message_append ASSISTANT (AI actor)
    A->>M: close client
```

1. `apps/web/src/app/api/chat/route.ts` mounts `createChatHandler` (`packages/ai/src/chat/handle-chat.ts`). `resolveUser` requires a user actor.
2. `parseChatInput` keeps only the last message. Earlier turns come from the database via `loadHistory`, so the client cannot forge history. `ensureConversation` creates or reads the conversation through core `execute` as the user.
3. `runAssistant` (`chat/run-assistant.ts`) gets a token from `getFirstPartyAccessToken` in `@bibi/auth`, then `connectMcp` opens the MCP client with `x-bibi-actor: ai` and the conversation id.
4. `prepareTools` (`chat/prepare-tools.ts`) builds the tool set from `tools/list` for the AI actor plus local tools (`skill_search`, `load_skill`, `ask_question`). `approval_confirm` is dropped even if listed.
5. `persistUserMessage` stores the user turn. `streamChat` (`chat/stream-chat.ts`) runs `streamText` with step, token and time limits from `ASSISTANT_LIMITS` and pipes it to a UI message stream. The model comes from `resolveAiModel` for the `assistant.chat` feature; an unchosen model returns 503 before anything is stored.
6. Each MCP call is handled by `apps/mcp/src/tools/operation-tool.ts`: queries and `approval: false` commands run through core `execute`; other AI commands go to `proposeApproval`.
7. When the stream ends, including on error or disconnect, `finishRun` (`chat/finish-run.ts`) stores the ASSISTANT message through MCP `message_append` and always closes the MCP client.

## Approval of a proposed change

```mermaid
sequenceDiagram
    autonumber
    participant L as Model
    participant M as MCP server
    participant C as Core
    participant B as Approval card
    participant R as /api/assistant/approval

    L->>M: tool call for a command
    M->>C: input and permission check
    M->>C: previewChange (rolled-back transaction)
    M-->>L: approval_required with token, summary, preview
    M-->>B: card rendered from the tool result
    B->>R: POST approve or reject, token, optional edits
    R->>M: approval_confirm as the user (no AI header)
    M->>M: verify token, apply edits, consume token
    M->>C: execute as actor ai, approvedBy user
    C-->>R: result and audit row
    R->>C: message append TOOL note (as user)
```

1. `requiresApproval` (`packages/core/src/operations/requires-approval.ts`) is true for the AI actor on a command. `proposeApproval` (`apps/mcp/src/approval/propose.ts`) validates input and permission first, so a failing proposal is never shown.
2. `previewChange` (`packages/core/src/operations/run-change-preview.ts`) runs the handler in a transaction that is always rolled back. The proposal carries the field diff and consequences. See [Change preview](/flows/change-preview/).
3. The token (`apps/mcp/src/approval/sign.ts`) is HMAC-SHA256 signed with `BETTER_AUTH_SECRET`, valid 10 minutes and bound to operation, input hash, organization and user.
4. `resolveToolUi` (`packages/ai/src/ui-contract/resolve-tool-ui.ts`) turns an approval proposal into the `approval-card` component. The card is under `apps/web/src/features/assistant/ui/generative/approval/`.
5. The card posts to `createApprovalHandler` (`packages/ai/src/approval/create-approval-handler.ts`), mounted at `apps/web/src/app/api/assistant/approval/route.ts`. Approve calls `confirmApproval`, which calls MCP `approval_confirm` with the user's token and no AI headers.
6. `confirmApproval` in `apps/mcp/src/approval/confirm.ts` rejects an AI caller, verifies the token, validates user `edits` (references and unknown fields are refused) and consumes the token once through core's `consumeApprovalToken`: a committed insert into `ConsumedApprovalToken`, unique per token across every web process, so a second confirm gets `CONFLICT` and a failed operation does not give the token back. It then runs `execute` as actor `ai`. The worker's `approval.purgeConsumed` job deletes rows an hour after the token expired.
7. `recordApprovalDecision` appends a TOOL message (`Approval update: ...`) as the user, so the next turn knows the outcome. Reject records the note and runs nothing.

### Proposal states

```mermaid
stateDiagram-v2
    [*] --> Proposed: command from AI actor
    Proposed --> Refused: invalid input or no permission
    Proposed --> Approved: user clicks Approve
    Proposed --> Rejected: user clicks Reject
    Proposed --> Expired: 10 minutes pass
    Approved --> Executed: approval_confirm runs execute
    Approved --> Failed: token invalid, used or operation error
    Executed --> [*]
    Rejected --> [*]
    Expired --> [*]
    Failed --> [*]
    Refused --> [*]
```

- `Refused` happens inside `proposeApproval`, before a token exists. `Expired` is shown by the card countdown; confirming an expired token returns `FORBIDDEN`. Reusing a token returns `CONFLICT`.
- A bad `edits` value is rejected before the token is spent, so the user can fix it and confirm again.

## Generative UI

- `TOOL_UI_REGISTRY` (`packages/ai/src/ui-contract/tool-ui-registry.ts`) maps a tool name to a component key and validated props. Tools without an entry must be listed in `GENERIC_UI_TOOLS`; `packages/ai/test/ui-contract.test.ts` fails otherwise.
- `ToolResultView` (`apps/web/src/features/assistant/ui/generative/tool-result-view.tsx`) maps the component key to a React component. Errors render as `error`, unknown shapes as `json`.

## Related

- ADR 0007 – AI-first UX
- ADR 0003 – Parity architecture
- ADR 0049 – The conversational change layer: previews and change sets
- ADR 0104 – MCP is served by the web app
- `packages/ai/CLAUDE.md`, `apps/mcp/CLAUDE.md`
