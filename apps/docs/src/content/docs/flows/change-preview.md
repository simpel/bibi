---
title: Change preview and change sets
description: How a proposed change is previewed before approval, and how several changes are applied as one.
sidebar:
  order: 11
---

- Every AI proposal carries a preview computed by core, not written by the model: before and after per field, record names, and consequences.
- The preview runs the real handler in a transaction that is always rolled back, so a command that would fail fails at proposal time.
- `changeSet.apply` runs several commands in one transaction behind one approval card, all or nothing.
- The preview is display only. The signed approval token still binds the exact input that runs.

## Preview

```mermaid
flowchart TD
    P["proposeApproval()"] --> V["parse input and authorize"]
    V --> Q["operation.consequences()"]
    V --> T["open transaction"]
    T --> H["run handler with recordChange"]
    H --> RB["throw PreviewDone: rollback"]
    RB --> D["diffRecord per recorded change"]
    D --> N["resolveNames: ids to names"]
    Q --> OUT["ChangePreview: group, changes, names, consequences"]
    N --> OUT
    OUT --> S["sign token, return approval_required with preview"]
    S --> C["approval card"]
```

1. `proposeApproval` (`apps/mcp/src/approval/propose.ts`) calls `previewChange` after `bindProposal` and before signing.
2. `previewChange` (`packages/core/src/operations/run-change-preview.ts`) parses input, authorizes like `execute`, and reads `operation.consequences` (an i18n key, values and severity `info` or `warning`) before the handler runs.
3. `dryChanges` runs the handler in a transaction with a `recordChange` collector and throws `PreviewDone` to roll back. Each record becomes create, update or archive. A field diff comes from `packages/core/src/change-preview/diff-record.ts`, which skips bookkeeping fields.
4. `resolveNames` (`change-preview/resolve-names.ts`) maps ids in paths and values to names, so the card shows "Boardroom" instead of an id. The result shape is `ChangePreviewSchema` in `change-preview/schema.ts`, including the feature `group`.
5. The card (`apps/web/src/features/assistant/ui/generative/approval/`) shows a change table and consequence list. A warning keeps Confirm disabled until the user ticks the acknowledge box.
6. Handlers that can be previewed must not make external calls; those belong in `external`, which runs after commit (ADR 0058).

## Change set

```mermaid
flowchart LR
    I["changeSet.apply(title, steps)"] --> S0["step 0: validate and authorize"]
    S0 --> R1["resolveReferences: $step:n.path"]
    R1 --> S1["step 1 ..."]
    S1 --> OK["all steps saved"]
    S0 -. "a step fails" .-> RB["nothing saved"]
    S1 -. "a step fails" .-> RB
```

1. `changeSetApplyOperation` (`packages/core/src/features/change-set/operations.ts`) needs `self:write`. Its steps are checked individually.
2. `applyChangeSet` (`change-set/apply-change-set.ts`) looks up each step operation and accepts only commands that need approval and are AI-allowed, excluding `changeSet.apply` itself.
3. A step input may use `"$step:<n>.<path>"` for an earlier step's output (`resolve-references.ts`).
4. Each step is run with its own validation and permission; audit rows name the step's own operation. The first failure rolls back everything, and issues are placed under `steps.<n>`.
5. After commit, the search indexing hook indexes each step's output (`packages/core/src/search/indexing-hook.ts`).
6. `changeSet_apply` uses the generic UI because the approval card lists every step's changes under one Confirm.

## Related

- ADR 0049 – The conversational change layer: previews and change sets
- ADR 0007 – AI-first UX
- ADR 0058 – External effects run after the commit
- `docs/specs/change-layer.md`
- Flow: [Assistant chat and approval](/flows/assistant/)
