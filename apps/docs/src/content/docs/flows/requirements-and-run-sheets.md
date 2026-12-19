---
title: Requirements and run sheets
description: How counts against the organization's own lists are matched to items and compiled into versioned run sheets that are published to a responsibility.
sidebar:
  order: 22
---

- A requirement is a count of one value of an organization list (for example a diet or an allergen) on an order or on one of its lines. It holds no personal data.
- A run sheet definition says which item types, fields and lists a run sheet covers and which responsibility receives it. Generating a run sheet snapshots the order's items and counts, and matches counts against the tags of each line's item.
- A changed order gives the next version, with changed rows marked ★ against the last published version. An unchanged order keeps its latest version.
- A match with an item that contains the counted value blocks the run sheet from being published. A match with an item that may contain it is only flagged.
- `runSheet.export` exports any run sheet version as json, csv or pdf for handover outside the system. `order.export` exports the order itself as json.

## Regeneration and publishing

```mermaid
sequenceDiagram
    autonumber
    participant S as Surface
    participant X as core execute()
    participant F as followUp
    participant G as runSheet.generate (system)
    participant DB as Postgres
    participant N as notify
    S->>X: requirement.create or update, line or order change
    X->>DB: write change, capture order version
    X->>F: regenerateForLine or regenerateForOrder
    F->>F: applicableDefinitions for the order
    loop each applicable definition
        F->>G: execute with runSheet:write and read features
        G->>DB: load order, definition, requirements, items
        G->>G: buildRunSheetContent and matchRequirements
        alt same as latest
            G-->>F: latest version returned
        else changed
            G->>DB: createVersion (next number, ★ rows)
        end
    end
    S->>X: runSheet.publish (id)
    X->>DB: check latest, unblocked, order open
    X->>DB: set publishedAt, store recipients snapshot
    X->>N: notifyRunSheetSent to recipients
    X-->>S: Result
```

1. `requirement.create|update|archive` (`packages/core/src/features/requirement/write-operations.ts`, `program:write` and `program:delete` for archive) store a `Requirement`: an order or a line (`lineId` null means the whole order), an entity type, a list value (`vocabularyValueId`) and a `quantity`. On a line the count replaces the order's count for that value. Zero means none there.
2. `effectiveRequirements` (`packages/core/src/features/requirement/effective.ts`) resolves the effective count per line and list value, with `level` `ORDER` or `LINE`.
3. `regenerateForOrder`, `regenerateForLine` and `regenerateForDefinition` (`packages/core/src/features/run-sheet/regenerate.ts`) are `followUp` steps. They run as the system with a fixed read and write permission set, since the change is the trigger and not the caller's right to generate (ADR 0092). A concurrent version number conflict is retried once.
4. `applicableDefinitions` picks active definitions that already have a version for the order, or that include the item type of a line whose state has `inRunSheets`.
5. `runSheet.generate` (`packages/core/src/features/run-sheet/operations.ts`, `runSheet:write`) builds the content, loads matches and compares them with the latest version via `sameAsLatest`. `createVersion` (`packages/core/src/features/run-sheet/versions.ts`) writes the next version.
6. `buildRunSheetContent` (`packages/core/src/features/run-sheet/build-content.ts`) produces rows: the order head, item rows of the definition's types and fields, and requirement rows of its lists. Each row carries its comments, so a comment change makes a new version (ADR 0115).
7. `runSheet.publish` (`packages/core/src/features/run-sheet/publish-operation.ts`, `runSheet:write`) refuses an order in a closing status, a version already published, a version that is not the latest and a blocked version (`checkNotBlocked`). It stores the recipients, which are the responsibility's assignee and followers on the order, as a snapshot (`currentRecipients`, ADR 0055). `notifyRunSheetSent` then notifies them. `runSheet.send` is an alias of publish.
8. `runSheet.fulfill` and `runSheet.unfulfill` (`packages/core/src/features/run-sheet/fulfill-operation.ts`) mark a published, unblocked latest version as done by the operational team, and reverse it.

## From counts to a run sheet

```mermaid
flowchart TD
    A["Org lists and values (vocabulary)"] --> B["Requirement: count on order or line"]
    B --> C["effectiveRequirements"]
    D["Item tags: contains and may contain"] --> E["matchRequirements"]
    C --> E
    F["RunSheetDefinition: types, fields, lists, responsibility"] --> G["buildRunSheetContent"]
    E --> H{"match kind"}
    H -->|contains| I["blocking: cannot publish"]
    H -->|may contain| J["flagged"]
    G --> K["Run sheet version"]
    E --> K
    K --> L["Diff against last published: mark ★"]
    L --> M["runSheet.publish to the responsibility"]
```

- `matchRequirements` (`packages/core/src/features/run-sheet/match-requirements.ts`) is pure. It compares each line's effective counts with the tags of the line's item (`item.resolve`). Only the definition's lists are matched. A count of 0 never matches.
- A `CONTAINS` match sets `blocking`. A `MAY_CONTAIN` match is flagged. Blocking matches come first.
- Definitions are managed with `runSheetDefinition.create|update|archive` (`packages/core/src/features/run-sheet-definition/write-operations.ts`) under `template:write` and `template:delete`. Creating or changing one regenerates the versions for open orders it applies to.

## Export

`runSheet.export` (`packages/core/src/features/run-sheet/export-operation.ts`, `runSheet:read`) returns one run sheet version as a file: `{ filename, mime, encoding, size, content }` (`ExportFile`, `packages/core/src/shared/export-file-schema.ts`, shared with `order.export`).

- `id` names the version; `version` picks another version of the same order and definition (`loadExportVersion`, `export-load.ts`).
- `toExportDocument` (`export-document.ts`) builds the document from the snapshot with `runSheetSections` (`sections.ts`), the same grouping the run sheet page uses: the order row, what to deliver (ITEM rows), the counted needs (REQUIREMENT rows), removed rows last, each with its ★ change. The definition's name, the responsibility's name and the field names are added only with `template:read`, `responsibility:read` and `configuration:read` (ADR 0071).
- `json` is that document (`schemaVersion` 1). `csv` (`export-csv.ts`) writes one line per row, RFC 4180 quoting, UTF-8 with a BOM, times as `YYYY-MM-DD HH:mm` in the organization's zone (`formatWallClock`). `pdf` (`export-pdf.ts`, `export-pdf-table.ts`) is an A4 document in pdfkit's built-in Helvetica, base64 encoded; text outside its encoding becomes `?`.
- Headings come from the `runSheet` messages in `@bibi/i18n` in the asked `locale`, else the caller's language.
- The web app's run sheet page has an Export menu (PDF, CSV, JSON) that downloads the file (`exportRunSheetAction`, `downloadExportFile`).

`order.export` (`packages/core/src/features/order/export-operation.ts`, `order:write`) returns a versioned json document (`schemaVersion` 1) with the order, its own field values and its status, for handover outside the system (ADR 0024). No pdf or csv export of the order itself is built.

## Related

- ADR 0021 – Configurable domain
- ADR 0024 – Order export instead of a partner entity
- ADR 0055 – Assignments store only explicit choices; the rest is derived
- ADR 0092 – Sheets become work orders
- ADR 0115 – Comments on orders and lines
- Specs: `docs/specs/orders-statuses-and-states.md` (line state `inRunSheets`), `docs/specs/assignments-and-responsibilities.md`
