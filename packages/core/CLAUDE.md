# @bibi/core – context for Claude

The parity core: every capability is defined **once** as an operation and then exposed the same way in web, GraphQL, REST and MCP (ADR 0003). Operations are the only way to read or change data.

## Operations
- `defineOperation({ name, kind, description, input, output, permission, handler, approval?, aiAllowed?, embeddable?, entityType? })`.
  - `name` = `<entity>.<verb>` (e.g. `venue.create`), stable across all surfaces. `description` is written for both humans and LLMs.
  - `input`/`output` are Zod schemas; `permission` = `<feature>:<action>`.
  - `handler({ input, context })` returns `Result` (`ok({ value })` / `err({ error: AppError })`), never throws strings.
  - Commands call `context.recordChange({ entityId, before, after })` for the audit row.
- Always run via `execute({ operation, input, context, afterCommit? })`: Zod validation → permission → handler → output validation → AuditLog (commands, same transaction) → `afterCommit` hooks.
- Calls to the outside world (a payment provider, mail to a customer) go in the operation's `external({ input, output, context })`, never in `handler`: `execute` runs it only after the commit, and a change preview, dry run or nested run never does. A failure leaves the record in a failure state and is returned. Why: ADR 0058.
- Internal work that follows a committed command on every surface (an order change regenerates its run sheets) goes in the operation's `followUp`, never in an `afterCommit` hook a surface passes: `execute` runs it after `external`, logs a failure (`operation.followUpFailed`) and never undoes the command. Why: ADR 0092.
- `execute` logs exactly one line per call: `operation.completed|rejected|failed`. Failed `afterCommit` hooks are logged as `operation.afterCommitFailed`; the indexing hook never throws and logs `search.index_failed`, so the command result is unchanged (ADR 0030, 0014).
- `context.db` is `scopedDb`: org scoping cannot be bypassed. Build the context with `createExecuteContext({ organizationId, actor, roles, permissions })`. `permissions` is resolved by `packages/auth`; `roles` are names for display only.
- AI actor: commands require human approval by default (`approval: true`, `requiresApproval`). `aiAllowed: false` means the AI actor may never run the operation (`authorize` refuses it, also after approval; MCP hides the tool). `Actor.approvedBy` is set only by the approval flow. Conversation bookkeeping uses `approval: false`.
- `systemOnly: true` marks an operation only the system runs (provider signals, worker jobs, the public pay page): `authorize` refuses every other actor with FORBIDDEN, and `createCoreOperations` refuses to list it, so no surface exposes it. Never check `actor.type` in a handler for this.
- Adapters that read straight from the database (graph edges) gate with core's `checkPermission`, the same check `authorize` runs; never re-implement it.
- `context.credential` (`session`, `accessToken`, `apiKey`) is set by `packages/auth`. `apiKey.create` requires `session` and refuses the AI actor (the secret must not enter a chat). An API key caller has `actor = { type: "apiKey", userId: null, apiKeyId }` and cannot run `self:*` operations.
- Client-safe subpackage `@bibi/core/schemas` (`src/schemas.ts`): only zod files. Import it in client code and in `@bibi/ai/ui`; add one line per new entity's `schema.ts`. Never Prisma, fs or operations in it.
- Adapters generate tools and endpoints from the registry (`registerOperations`, `listOperations`, `getOperation`).
- `seedSystemSkills` and `seedDemo` are imported from `@bibi/core/seed` and `@bibi/core/seed/demo`, never from the index: they read files and must not end up in the web bundle.

## Errors
- `AppError` codes: `NOT_FOUND | FORBIDDEN | UNAUTHENTICATED | VALIDATION | CONFLICT | INTERNAL | UNAVAILABLE` (503: the feature lacks configuration, e.g. an AI model). Build them with `shared/errors.ts` (`notFound`, `conflict`, `invalid`).
- Surfaces map with `toHttpStatus`, `toGraphqlExtensions`, `toMcpError`; no custom mappings.
- Data other users own returns `NOT_FOUND`, not `FORBIDDEN`, so existence does not leak.
- `UNAUTHENTICATED`: no principal.
- `FORBIDDEN`: a missing capability only (`<feature>:<action>`). Never use it for a record, so it never reveals one. A caller-only operation without a user uses `requireUser`.
- `NOT_FOUND`: a record that is missing, archived or out of the caller's scope.
- `VALIDATION`: input shape or meaning only. Never authorization.
- A referenced record the caller may not read (`checkReadable`) is `FORBIDDEN` with the input field as the issue `path`.

## Feature folders (`src/features/<entity>/`)
- Fixed filenames: `schema.ts`, `operations.ts`, `embeddable.ts`. Adapters (`graphql.ts`, `rest.ts`, `mcp.ts`, `ui/`) are added by their surface. New entity: `pnpm gen entity`.
- Archiving = soft delete (`status: ARCHIVED`, `archivedAt` set). Only an archived record with its own page is hard deleted, through `<entity>.delete` (built with `defineDeleteOperation` from its `deletion-kind.ts`) or the retention job (`purgeExpiredArchives`); `<entity>.restore` brings one back. Each kind lists its archived rows (`archived`), read by the Archive page (`archive.list`) and the retention job. Rules per relation: "Deleting" in `packages/db/CLAUDE.md`. Why: ADR 0118.
- Pagination: `shared/page-input.ts`.
- An export for handover outside the system returns `ExportFile` (`shared/export-file-schema.ts`, built with `toExportFile`): text as utf8, binary (pdf) as base64. Its headings come from `@bibi/i18n` messages, never strings in core.

## Permissions (ADR 0034, 0050)
- A permission is `<feature>:<action>`. Features and actions: `FEATURE_SPECS` (`permissions/features.ts`); actions are `read|write|delete`, `write` and `delete` imply `read`; `submit` (feature `inbox` only) does not, and denying `read` keeps an allowed `submit`. The owner feature of every entity type is `ENTITY_FEATURE` (`permissions/entity-features.ts`).
- Roles are fixed presets (`member < manager < admin`, `permissions/fixed-roles.ts`, `PRESET_PERMISSIONS` in `permissions/presets.ts`). Admins add per-member and per-API-key allow/deny overrides (`PermissionOverride`, `applyOverrides`, `permission.get|update`). Denying `read` hides the feature. Locked features (`member`, `apiKey`, `paymentAccount`, `integration`, every action but `read`) come only from the `admin` preset.
- `self` (own conversations, skills, preferences, settings, connected apps) is always on and is not a feature: `self:read|write`. The system actor gets `FORBIDDEN` on user-scoped data.
- Anti-escalation (`features/member/role-access.ts`, by rank): nobody gives a role above their own or changes a member above them. The organization always keeps one admin (`checkAdminKept`, also for system). `parseMemberRole` turns an unknown stored role into `null`, which grants nothing.
- Adding a permission: see "Adding a permission" in `packages/auth/CLAUDE.md`.

## Feature scope (ADR 0050, 0071)
- An owner operation returns only data of its own feature. Another feature's record is an id, resolved through that feature's own operation.
- A view read model (a query that answers one screen, e.g. `calendar.range`) may join other features' data. Each such field goes through `visibleTo` (`shared/visible-to.ts`) and is `null` or empty without that feature's `read`; its description names the feature. Views never write and are never snapshotted. Why: ADR 0071.
- Inputs that reference another feature's id are checked with `checkReadable(<feature>:read)`. Errors never describe records the caller cannot view.
- Snapshots copied from another feature need its `read` at copy time. Audit, search text and approval previews only show what the caller may view.
- If an owner operation needs another feature's data in its output, the scope is wrong: fix the scope, or answer the screen with a view read model.
- A heavy screen (its first paint needs several features) gets a view read model, so the page and the assistant each answer it in one call (`order.view`, `calendar.range`). Why: ADR 0097.

## Configurable domain (ADR 0021, 0026, 0059)
- No domain words in code. Base entities and capabilities: `features/entity-type/capability-kinds.ts`. Field kinds: `features/field-definition/field-kinds.ts`.
- Field values live in `Item.fields` (JSON) under the field's `key`; `buildFieldsSchema({ specs })` (client-safe) validates them.
- "Data exists → `CONFLICT`" is enforced in `entity-type/capabilities.ts`, `field-definition/field-rules.ts` and in the archiving operations.
- `BUNDLE` parts (`ItemPart`) are replaced as a set via `parts`; `item/part-graph.ts` rejects cycles and more than 5 levels. Capabilities, demands and buffers are accepted but only partly built: plan and issues in `docs/plans/type-capabilities-and-resources.md`.
- Setup and teardown buffers (ADR 0059): derive effective minutes only with `effectiveBuffers` (`shared/buffers.ts`); `sync_line_occupancy.sql` applies the same rule to holds, so change both together.
- Pool targets (ADR 0059): free units and the prepick are derived on read (name then id order, soft holds do not take a unit) from `poolUnitsWhere` and `takenIn` (`item/pool-free-units.ts`), shared by `item.freeUnits` and allocations. Demands store the selector (`PoolTargetShape`; tags as `ItemDemandTag` rows).
- Demands and allocations (ADR 0059): only `syncAllocations` (`line-allocation/sync-allocations.ts`) creates, fills and archives a line's `LineAllocation` slots; call it after any change to a line's item, time or status, or to a demand (`resyncDemandLines`). A mandatory demand is met only when a unit is allocated (`CONFLICT` naming the pool and windows); the prepick also checks the unit's own mandatory demands (`chainShortfall`). Never write allocation holds: the trigger does.
- Templates are data (`templates/vocabularies/`, `templates/configuration/`) imported through the shared insert helpers; imports are idempotent (existing names are skipped).

## Assignments and responsibilities (ADR 0034, 0055, 0056)
- Assignment rows store only explicit choices. Applicable responsibilities, default assignees and default followers are derived on read (`deriveAssignment`). Never create or archive rows when lines change.
- Who is related to an order (creator, assignees, followers, chosen or default) is the trigger projection `RecordRelation` (ADR 0113, `sync_record_relations.sql`). Read it, never write it; the `record-relations` reconciliation compares it with `listSubjectAssignments`.
- Rows reference the subject's `Record` (`recordId`, composite FK) while the API keeps `subjectType`/`subjectId`.
- Id lists on responsibilities and run sheet definitions are join rows: read and write them through the `*-rows.ts` helpers, never as JSON.

## Providers (ADR 0087, 0100)
- A provider is one adapter folder in `src/providers/<key>/` registered in `providers/registry.ts`; it declares its ports (`providers/types.ts`: `connect` OAUTH | HOSTED_ONBOARDING | CREDENTIALS, `collect`, `invoicing`, `signals`). Code outside `src/providers/` dispatches through `getProvider`/`providersWith` and never names a provider.
- A venue has one connected accounting system (`capabilities.ledger`) at a time: `checkOneLedger` refuses a second connect (`CONFLICT`) and `moveInvoiceRoute` moves a saved INVOICE route to the ledger that connects (`features/integration/one-ledger.ts`). Why: ADR 0108.
- Which provider takes a method comes only from `resolveRoute({ context, method })` (`PaymentMethodRoute`; no row = the connected provider that can take it; a route to an unconnected provider is `CONFLICT`, also when saving one: `paymentSettings.update` refuses it, and the Payment methods page offers only connected services).
- Provider calls run in `external`, never in a handler. An OAuth access token comes only from `getAccessToken` / `authFor` (`providers/oauth/`, `providers/connections.ts`): a refresh rotates the refresh token and a rollback would lose it. Secrets are sealed with `sealSecret` and never appear in an output, log or audit row.
- Inbound events become `ProviderSignal`s; webhooks go through `receiveProviderWebhook` / `applyProviderDelivery` (dedupe in `ProviderEventReceipt`), invoice payments through `recordProviderPayments`. Each is applied as SYSTEM by `payment.applySignal`, `invoice.applySignal` or `integration.applySignal` (`systemOnly`).
- A refund, cancel or credit writes its row first (refund PENDING, credit note PENDING when a provider must confirm) and calls the provider in `external`; the signal completes it. A refund stores its reference before the call when the provider derives it (`refundReference`), sends only its own row, and stays PENDING on an ambiguous failure (`UNAVAILABLE`, `INTERNAL`); only a definite refusal is FAILED. A success by any route closes the other open attempts (`closeOpenAttempts`); money on a second attempt is an over-payment (`overpaid`), never absorbed. What a payment refunded is the sum of its SUCCEEDED `PaymentRefund` rows (`refundTotals`), never stored. An invoice or prepayment invoice in a `ledger` provider takes only payments that provider can book (`checkLedgerAccepts`). Money needs a ledger: documents and payment links are refused without one (`requireLedger`). Why: ADR 0100, 0106.
- A refund left PENDING is finished only by `payment.retryRefunds`, and a credit left unconfirmed only by `invoice.retryCredits` (both in the worker's `payment.refundRetry` job; `collect.refundStatus` and `invoicing.creditStatus` read it at the provider first, and only a MISSING one is sent again). Why: ADR 0100, 0106.
- `integration.completeConnect` (web callback) is run directly, never registered; `integration.refreshExpiring`, `payment.retryRefunds` and `invoice.retryCredits` (worker) are `systemOnly`.
- Tests swap a provider with `setProviderAdapter({ key, adapter: createMemoryProvider(...).adapter })` and undo with `resetProviderAdapters()`.

## Bibi's own billing (ADR 0091, 0095)
- Stripe goes only through `getBillingGateway()` (tests: `setBillingGateway({ gateway: createMemoryBillingGateway() })`); its key and prices come from the platform row `BillingConfig` (`loadBillingKeys`), never env. Unconfigured, nothing is gated.
- A new member or invitation takes a seat only through `claimSeat` (in the caller's transaction); seat quantity reaches Stripe only through `syncSeats` in a `followUp`. Access is derived on read (`deriveAccess`), never stored.

## Analytics (`src/analytics/`, spec: `docs/specs/analytics.md`)
- `execute` emits an event for an operation only if it is in `rules-*.ts` (`operation name → { event, when?, props? }`). Props are coarse primitives, never a DTO, name, email or phone; a test enforces the allowed keys.
- Anything that is not an operation (auth hooks, billing transitions, the assistant's proposals) calls `trackEvent`. It is fire and forget, never throws, sends nothing from CLI scripts, and inside a command's transaction waits for the commit.
- Never await analytics, never let it change a `Result`, never add noisy operations (reorders, toggles).

## Platform operations (ADR 0015)
- `src/platform/`: `definePlatformOperation` and `executePlatform` with a `PlatformContext` built only by `resolvePlatformContext` in auth. Same chain as `execute`; handlers see only `PlatformDb`. They are **not** registered in the org registry and not in GraphQL, REST or MCP.
- `resolveAiModel({ feature })` returns the admin's choice (cached 30 s). No default: unchosen → `UNAVAILABLE` and `ai.modelNotConfigured`. New AI feature: an entry in `AI_FEATURES`, `resolveAiModel` where it runs, texts in `admin.aiModels.features`.

## AI data layer
- Conversations are private to `ownerUserId`; an admin (`assistant:read`) and the system actor may read all, only the owner renames and appends. Rule in `features/conversation/access.ts`.
- `message.append`: `parts` are AI SDK `UIMessage` parts stored as is (max 256 kB); the AI actor may only append `ASSISTANT`/`TOOL` in its own conversation.
- Skills: SYSTEM is read-only, ORGANIZATION requires admin, PERSONAL only the owner (`features/skill/access.ts`). SYSTEM skills are English markdown in `src/skills/system/`, seeded with `pnpm --filter @bibi/core seed:skills`.

## Search
- A searchable entity implements `Embeddable` and is registered in `search/embeddables.ts`. `embed` is injected by the app; core has no AI SDK dependency.
- `search` filters each hit through `load({ ids, db, viewer })`, so archived rows and things the user may not see are removed. `load` without `viewer` is for the indexer.

## Boards (ADR 0067)
- A status carries no move rules except gates into it (`OrderStatusGate`, optional source status, ADR 0067 §5, ADR 0076). Movement is free unless the status has `restrictsNext`; then only its `OrderStatusTransition` rows count. The move rule is `moveRuleOf` (`order-status/move-rule.ts`) and is checked only in `moveOrder` and, for tasks, `taskMoveBlockers` (both through `statusBlockers`). Write transitions through `replaceTransitions` and gates through `replaceGates` only (no nested writes: the scoped client refuses them).
- `pipeline:write|delete` is the admin-only flow (statuses, flags, order, Allowed next, gates, item states, the grid, pipeline setup) and stays out of the manager and member presets. Boards and phases (`board.*`, `boardPhase.*`) use the `board` feature: commands run on `board:read` and check the view in the handler (`features/board/access.ts`, `editable.ts`): visibility, `board:write` for the default view, owner or `board:delete` to share or archive (ADR 0111). Never put view setup on `pipeline:*` or a flow operation on `board:*` (ADR 0076).
- A status is in at most one phase per board; only the `board`, `boardPhase` and `orderStatus` (create, archive) operations place or unplace one; never write `BoardPhaseStatus` from another feature. Archiving a phase or board never touches orders or statuses. A `pipeline.board` card's `columnId` is a phase id, never a status id.
- Tasks on the pipeline (ADR 0121): a status shared by orders and tasks; only a `tasks` status (never closing) holds a task without an order. `Task.statusId` is written only through `task/task-status.ts` (`defaultTaskStatusId`, `settleTaskStatus`, `moveTasksToDefault`), `task.move` and `linkTasks` (clears it); a status change that unflags or archives a status moves its tasks after the status is saved. Gates a task cannot meet are skipped (`TASK_GATES`), never failed; a task card's `allowedStatusIds` come from `taskTargets`, the rule `task.move` checks.

## Demo data
- `seedDemo()` in `src/seed/demo/`, CLI `seed:demo`; the spec is `docs/demo-seed.md`. Everything goes through `execute` as SYSTEM, except the Better Auth rows. Checks are in `checks.ts` and `config-checks.ts`; each organization has only its default pipeline view (ADR 0111).

## Tests
- Vitest against a real Postgres (`docker compose up -d postgres`, `pnpm db:migrate`), no mocks. Each test creates its own org via `testContext()`; tests that create members need a real organization (`testOrg()` in `test/org-helpers.ts`). `testContext({ role })` resolves permissions from the preset; pass `permissions` to test overrides. Deterministic `fakeEmbed` in `test/fake-embed.ts`.
