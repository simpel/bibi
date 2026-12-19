---
title: Onboarding
description: From signing in to a working organization - the welcome flow, setup presets, the setup checklist and importable lists.
sidebar:
  order: 43
---

- Onboarding is the non-AI welcome flow under `/welcome` and `/:org/welcome` (ADR 0061). It replaced the AI chat with a live picture of ADR 0045, which is superseded. The React Flow status path component of that design (`packages/ui/src/components/setup-panel/status-path.tsx`) exists in `@bibi/ui` but no page in `apps/web` uses it.
- Creating an organization runs Better Auth's organization hooks, which give it defaults through core as SYSTEM. Setup status (`PENDING`, `COMPLETED`, `SKIPPED`) is stored on `OrganizationProfile`.
- Setup picks a venue kind (a preset of item types) and saves it through `pipelineSetup.activate`, then creates example orders. Skipping is always allowed.
- After the flow, a non-blocking setup checklist (`setupChecklist.*`) guides the rest. Ready-made lists are imported with `vocabulary.importTemplate`.

## Organization creation to setup

```mermaid
flowchart TD
  A["/welcome: your orgs, invitations, Create new"] -->|"Create new"| B["/welcome/new: name, slug, time zone"]
  A -->|"pick or accept"| R
  B --> H["Better Auth: beforeCreateOrganization (slug, zone checks)"]
  H --> I["afterCreateOrganization: core provisionOrganization as SYSTEM"]
  I --> R["/:org/welcome router (server redirect)"]
  R -->|"profile incomplete"| P["profile: name, phone, avatar"]
  R -->|"setup PENDING and pipeline:write"| S1["setup/organization"]
  R -->|"setup PENDING, no pipeline:write"| D["done"]
  R -->|"nothing left"| BOARD["/:org/pipeline"]
  P --> R
  S1 --> S2["setup/kind"] --> S3["setup/spaces, food, extras"] --> S4["setup/review"]
  S4 -->|"Activate"| ACT["pipelineSetup.activate, setOrganizationSetupStatus COMPLETED, pipelineSetup.createExamples"]
  S4 -->|"Skip for now"| SK["setOrganizationSetupStatus SKIPPED"]
  ACT --> BOARD
  SK --> D
```

1. `/welcome` lists the user's organizations and pending invitations and offers creation. Joining by verified work domain or invite code is covered in `docs/specs/welcome.md` (ADR 0078).
2. `/welcome/new` creates the organization through Better Auth. The hooks are in `packages/auth/src/organization/before-create-hook.ts` and `packages/auth/src/plugins/provision-organization-hook.ts`. The latter calls core `provisionOrganization` (profile with the chosen time zone, domain join, a minimal set of order statuses), emits `org.created` and `trial.started`, and clears the creation metadata.
3. `apps/web/src/app/[locale]/[org]/welcome/page.tsx` renders nothing: it redirects to `nextWelcomeStep` (`apps/web/src/features/welcome/lib/welcome-step.ts`). Order: profile, then setup only while `PENDING` and the member can set up (`pipeline:write`), else `done`. The app layout runs the same check.
4. Setup steps are pages under `apps/web/src/app/[locale]/[org]/welcome/setup/` (`organization`, `kind`, `spaces`, `food`, `extras`, `review`). The draft lives in a layout provider and `sessionStorage`.
5. `activateSetupAction` in `apps/web/src/features/welcome/setup-actions.ts` runs `pipelineSetup.activate` (item type groups, types and states, statuses and grid in one transaction, `packages/core/src/features/pipeline-setup/activate.ts`), then sets the status `COMPLETED`, then `pipelineSetup.createExamples`. A failed activation leaves setup `PENDING`. Failed examples are logged (`welcome.examplesFailed`) and do not fail setup.
6. Venue-kind presets are data in `packages/core/src/templates/setup-presets/` (item types per kind, i18n keys for names). Order statuses, item states and the status grid come from `packages/core/src/templates/`. Core holds no domain words (ADR 0021).

## After setup: checklist and lists

```mermaid
flowchart LR
  APP["App shell"] --> G["setupChecklist.get (view read model)"]
  G --> STEPS["steps derived from data, plus SetupChecklistMark rows"]
  STEPS --> CARD["floating card: next open step"]
  CARD --> M["markStep: DONE, SKIPPED or undo"]
  CARD --> HID["setHidden: the member's own HIDDEN mark"]
  CARD --> LIST["lists step links to /admin/lists"]
  LIST --> IMP["vocabulary.importTemplate: ready-made list becomes an editable list"]
```

- `packages/core/src/features/setup-checklist/` holds `steps.ts` (the step table), `detect.ts` (done-when checks, derived on read) and `marks.ts`. A step shows only to callers with its feature's `write`. The card never blocks.
- `vocabulary.importTemplate` (`packages/core/src/features/vocabulary/write-operations.ts`, `configuration:write`) copies a template from `packages/core/src/templates/vocabularies/` (for example `diet`, `accessibility-needs`, `eu-14-allergens`) into an ordinary list; it is refused if a list with that name exists. The web button is `apps/web/src/features/vocabulary/ui/import-template-button.tsx`.
- Demo data (`pnpm --filter @bibi/core seed:demo`, `docs/demo-seed.md`) is a developer tool, not part of this flow.

## Related

- ADR 0061 – Welcome flow without AI
- ADR 0045 – Soft-landing onboarding with the assistant (superseded by 0061)
- ADR 0078 – Domain join, invite codes and a primary organization
- ADR 0064 – Time and time zones
- ADR 0043 – Order and configurable phases
- ADR 0044 – Line states and the phase grid
- ADR 0021 – Configurable domain
- `docs/specs/welcome.md`, `docs/specs/setup-checklist.md`
