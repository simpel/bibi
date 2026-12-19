# Permissions

Current behaviour. Why: ADR 0050 (presets and overrides), 0034 (fixed roles), 0005 (API keys), 0015 (superadmin). The feature list and each preset's content live in code and are not repeated here: `FEATURE_SPECS` (`packages/core/src/permissions/features.ts`) and `PRESET_PERMISSIONS` (`permissions/presets.ts`).

## Model
- A permission is `<feature>:<action>`. Actions are `read`, `write`, `delete`. `write` covers creating, changing, sending (quotes, run sheets), exporting an order and moving an order to another status (exporting a run sheet needs only `runSheet:read`, so whoever receives it can print it); `delete` is the archive action (Bibi never hard-deletes). `write` and `delete` imply `read`. Some features have no `delete`; the audit log is `read` only.
- Always on, with no permission (`self`): the caller's own conversations, personal skills, preferences, settings and connected apps, and search (it only returns what the caller may view).
- Fixed roles `member < manager < admin` are presets: constant permission sets in code, never configurable per organization. Every member and every API key has exactly one preset. The organization creator gets `admin`.
- Overrides (`PermissionOverride`, org-scoped, unique per subject + permission): an admin allows or denies one `feature:action` for one member or API key. Effective permissions = preset, plus `allow`, minus `deny`. Only differences are stored, so a preset change reaches everyone on it. Only callers with `member:write` read or change overrides; changes are audited.
- Admin-only lock (`LOCKED_FEATURES`: `member`, `apiKey`, `paymentAccount`, `integration`): every action but `read` comes only from the `admin` preset. Overrides on them are refused (`VALIDATION`) and stale rows are ignored.
- Flow versus views (ADR 0076): `pipeline:write|delete` is the flow (statuses, flags, order, Allowed next, gates, item states, the status grid, pipeline setup) and stays admin-preset-only by default. `board:read|write|delete` covers boards and phases (setup group; manager preset in full, member `read`). Every member makes and shares their own views on `board:read`; `board:write` configures the default view and `board:delete` manages anyone's view (ADR 0111).
- Packages versus run sheet definitions (ADR 0112): `orderTemplate:*` covers packages (catalog group; manager preset in full, member `read`). `template:*` covers only run sheet definitions and stays admin-preset-only by default.
- `read` can be denied on any feature except the shared vocabulary (`ALWAYS_VISIBLE_FEATURES`: `configuration`, `pipeline`, `board`, `template`, `orderTemplate`, `responsibility`, `member`), because type, status and list names and colleagues' names are labels on every screen. Pages, navigation, tools and the assistant follow the effective permissions.
- Roles are resolved live from `member` on every request (one extra indexed query), so role changes and overrides apply at once. `packages/auth` resolves; core owns the model.
- Anti-escalation: nobody gives a role above their own or changes or removes a member above them; invitations and API keys can carry any fixed role up to the caller's own. The organization always keeps one admin (`checkAdminKept`, `CONFLICT`).
- Removing a member leaves no relation behind, in the same transaction: their explicit assignments and follows are dropped (a row left with no choice is archived), shares with them are deleted, their unshared views are archived and their shared views pass to the remover; it is `CONFLICT` naming the responsibilities while they are a default assignee or default follower (`features/member/release-relations.ts`).
- The platform role `superadmin` is separate (ADR 0015), outside presets and overrides, and grants nothing inside an organization by itself.

## API keys
- A key belongs to the organization, not to a user. It has its own preset and overrides. It keeps working when its creator leaves; removing a member does not revoke keys.
- Only admins create, change and revoke keys (`apiKey:*`, locked). A key never creates keys; the AI actor never does.
- The audit actor for a request made with a key is the key (`actor.type = "apiKey"`, `apiKeyId`); the creating admin is recorded on the key. Keys cannot run `self:*` operations.

## Feature scope: no cross-feature data
Denying `read` on a feature must hide its data everywhere, not only its own pages. If one feature shows another feature's data, fix the scope instead of adding checks around it.
- **One feature per output.** An operation returns only data owned by the feature of its `permission` (owner map `ENTITY_FEATURE`, `permissions/entity-features.ts`). Another feature's record appears only as its id.
- **Resolve through the owner.** A surface that needs another feature's data calls that feature's own operation. If it returns `FORBIDDEN`, the surface shows the piece as hidden and keeps working; it never fails the whole page.
- **Inputs are checked too.** An operation that takes another feature's id calls `checkReadable({ permission: "<feature>:read" })` first. Neither output nor error message may reveal a record the caller cannot view (no id-to-name oracle).
- **Snapshots need `read` at copy time.** Copying another feature's data (quote lines from items, run sheet rows from the program, invoice from lines via `checkLinesReadable`) requires `read` on the source when the copy is made. After that the copy belongs to the copying feature. A DRAFT quote shows the order's lines live only to a caller with `program:read`.
- **Derived views follow the owner.** Audit entries show only when the caller may view the entity's feature, and audit images are DTOs. Search text holds only the entity's own fields. Approval previews name only records the caller may view.
- **Record-wide refusals** (`usageConflict`) name only blocking records whose feature the caller may read (`BASE_FEATURE`); otherwise the message is "It is still in use" with neither names nor a count.
- **Engine writes are not scope leaks.** A command may keep another feature's derived or engine-owned rows in step without that feature's `write`, as long as its output and errors stay in scope: `itemDemand.*` (`item:write`) re-derives line allocations (`program`), and `line.*` prefills them (ADR 0059 addendum). Choosing a unit by hand (`lineAllocation.assign`) needs `program:write` plus `item:read`.
- **Bundles are declared.** A feature that owns several entity kinds says so in `ENTITY_FEATURE` (e.g. `order` owns occupancy, assignments, order email and status history; `program` owns lines, alternative groups, requirements and line states; `payment` owns deposits, invoices and balance). Nothing else crosses.
- **Known limit.** Chat history stores tool results as they were; denying a permission later does not rewrite old conversations.
- **Guard.** A core test fails when an operation's output schema has a field named after another feature's entity (`customerName`, `itemPriceMinor`, ...) or when an audited entity type has no owner in `ENTITY_FEATURE`.

## UI
- `/admin/members/<id>/permissions` and `/admin/api-keys/<id>/permissions`: a page per subject with the preset and a grid of features × actions. Each cell shows the preset value and whether it is overridden, and can be reset to the preset.
- Following is for anyone who may view the subject: `assignment.follow` and `assignment.unfollow` need `order:read` (an item also `item:read`) when members follow or unfollow for themselves, and `order:write` to change someone else's follow (an API key always needs it).

## Adding a permission
See `packages/auth/CLAUDE.md`.
