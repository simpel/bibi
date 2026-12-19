---
title: Permissions
description: How a caller's preset and overrides become an effective permission set, how operations and view read models are gated, and how platform operations differ.
sidebar:
  order: 4
---

- A permission is `<feature>:<action>` with actions `read`, `write`, `delete`. `write` and `delete` imply `read`. The feature and action list is `FEATURE_SPECS` in `packages/core/src/permissions/features.ts`.
- Three fixed role presets, `member < manager < admin` (`permissions/fixed-roles.ts`, `permissions/presets.ts`). Admins fine-tune a member or an API key with allow and deny overrides.
- `member`, `apiKey`, `paymentAccount` and `integration` (every action but `read`) are locked to the admin preset and cannot be granted by override.
- An owner operation returns only its own feature's data. A view read model may join other features, each field gated by that feature's `read`.
- Platform operations use a separate superadmin-only path and are never on GraphQL, REST or MCP.

## Resolving effective permissions

```mermaid
flowchart TD
    M["Member row role, or API key metadata.role"] --> PR["parseMemberRole: preset or null"]
    PR --> PS["presetPermissions (null grants nothing)"]
    O["PermissionOverride rows: ACTIVE, subject MEMBER or API_KEY"] --> AO["applyOverrides"]
    PS --> AO
    AO --> L{"Override valid and not locked?"}
    L -->|"no"| IGN["Ignored"]
    L -->|"allow"| ADD["Add action"]
    L -->|"deny"| DEL["Remove action, deny read removes the feature"]
    ADD --> SET["PermissionSet on ExecuteContext"]
    DEL --> SET
    IGN --> SET
```

## The decision at run time

```mermaid
flowchart TD
    S["execute: authorize"] --> SO{"operation.systemOnly and actor not system?"}
    SO -->|"yes"| F1["FORBIDDEN"]
    SO -->|"no"| SY{"actor is system?"}
    SY -->|"yes"| OK["Allowed"]
    SY -->|"no"| ID{"user id or api key id present?"}
    ID -->|"no"| U["UNAUTHENTICATED"]
    ID -->|"yes"| SELF{"apiKey and permission is self:*?"}
    SELF -->|"yes"| F2["FORBIDDEN"]
    SELF -->|"no"| AI{"actor ai and aiAllowed false?"}
    AI -->|"yes"| F3["FORBIDDEN"]
    AI -->|"no"| HP{"hasPermission: self:* or set includes action?"}
    HP -->|"no"| F4["FORBIDDEN: Missing permission"]
    HP -->|"yes"| OK
    OK --> VW["View read model: visibleTo per joined field"]
```

## Steps

1. **Presets.** `PRESET_PERMISSIONS` (`packages/core/src/permissions/presets.ts`): `member` reads every feature except the admin-only ones (`audit`, `assistant`, `apiKey`, `finance`, `integration`, `billing`) and works inbox, comments, tasks and reservations. `manager` adds bookings, selling and money features and item write. `admin` has everything. A stored role that is not a fixed role is `null` and grants nothing (`parseMemberRole`).
2. **Overrides.** `applyOverrides` (`permissions/overrides.ts`) adds `allow` and removes `deny`. Unknown or locked overrides are ignored. Denying `read` takes the feature away. Overrides are managed through `permission.get|update` (ADR 0050).
3. **One resolution.** `resolveSubjectAccess` (`permissions/resolve-subject.ts`) reads `PermissionOverride` and `RecordScopeOverride` rows and is shared by `packages/auth`, notifications and the permission grid. It is read live per request, so changes apply at once. `packages/auth/src/resolve/membership.ts` and `from-api-key.ts` call it.
4. **Gate.** `authorize` (`operations/authorize.ts`) and `checkPermission` (`operations/check-permission.ts`) are the decision above. Adapters that read straight from the database (GraphQL edges) call `checkPermission` too and never reimplement it. `hasPermission` (`operations/permission.ts`) is an exact lookup, and `self:*` is always granted.
5. **AI actor.** For an AI actor, commands return an approval proposal before running. `aiAllowed: false` refuses the operation even after approval, and MCP hides the tool. See [Request lifecycle](/flows/request-lifecycle/).
6. **Anti-escalation.** `features/member/role-access.ts` stops anyone granting a role above their own or changing a member above them, and the organization keeps at least one admin.
7. **Feature scope.** An owner operation returns only data of its own feature. A view read model (for example `order.view`, `calendar.range`) wraps each joined field in `visibleTo` (`packages/core/src/shared/visible-to.ts`), which gives `null` without that feature's `read`. Referenced ids from another feature are checked with `checkReadable`. `FORBIDDEN` means a missing capability only, and data the caller may not see is `NOT_FOUND`.
8. **Record scopes.** `scopes` (`related` or `all` per root, ADR 0113) come from `RecordScopeOverride` and limit which records a caller sees, separately from the feature permissions.
9. **Platform operations.** `executePlatform` (`packages/core/src/platform/execute-platform.ts`) runs the same chain but authorizes only the system actor or a user whose context carries `platformRole: "superadmin"`. The context is built only by `resolvePlatformContext`. Handlers see only `PlatformDb`, and audit rows use `PLATFORM_SCOPE`.

## Related

- ADR 0015 – Superadmin
- ADR 0034 – Fixed access roles and configurable responsibilities
- ADR 0050 – Permission presets and per-user overrides
- ADR 0071 – View read models: one query per screen, every field gated by its feature
- ADR 0113 – Record access by relation
- `docs/specs/permissions.md`, `docs/specs/record-access.md`, `packages/core/CLAUDE.md` ("Permissions"), `packages/auth/CLAUDE.md` ("Adding a permission")
