import { ok, type Result } from "../../errors/result";
import type { OperationContext } from "../../operations/types";
import { canView } from "../../shared/can-view";
import { notFound } from "../../shared/errors";
import { effectiveTimeZone } from "../../time/time-zone";
import { type ExportFacts, type ExportField, fieldsOfRows } from "./export-document";
import type { RunSheetExportInput, RunSheetExportLocale } from "./export-schema";
import type { RunSheetDto } from "./schema";
import { RUN_SHEET_INCLUDE, toRunSheetDto } from "./to-run-sheet-dto";

type Ctx = { context: OperationContext };

/** The version `id` names, or another `version` of the same order and definition. */
export async function loadExportVersion({
  context,
  input,
}: Ctx & { input: Pick<RunSheetExportInput, "id" | "version"> }): Promise<Result<RunSheetDto>> {
  const named = await context.db.runSheet.findFirst({
    where: { id: input.id },
    include: RUN_SHEET_INCLUDE,
  });
  if (!named) return notFound({ entity: "RunSheet" });
  if (input.version === undefined || input.version === named.version) {
    return ok({ value: toRunSheetDto({ row: named }) });
  }
  const { orderId, runSheetDefinitionId } = named;
  const other = await context.db.runSheet.findFirst({
    where: { orderId, runSheetDefinitionId, version: input.version },
    include: RUN_SHEET_INCLUDE,
  });
  return other ? ok({ value: toRunSheetDto({ row: other }) }) : notFound({ entity: "RunSheet" });
}

/** The definition's name and included fields, each only when the caller may read its feature. */
async function loadDefinitionFacts({ context, runSheet }: Ctx & { runSheet: RunSheetDto }) {
  if (!canView({ context, feature: "template" })) {
    return { title: null, fields: fieldsOfRows({ runSheet }) };
  }
  const definition = await context.db.runSheetDefinition.findFirst({
    where: { id: runSheet.runSheetDefinitionId },
    select: {
      name: true,
      fields: {
        select: { field: { select: { key: true, name: true } } },
        orderBy: { position: "asc" },
      },
    },
  });
  if (!definition) return { title: null, fields: fieldsOfRows({ runSheet }) };
  const named = canView({ context, feature: "configuration" });
  const fields: ExportField[] = definition.fields.map(({ field }) => ({
    key: field.key,
    name: named ? field.name : field.key,
  }));
  return { title: definition.name, fields };
}

/** Names the export shows next to the snapshot, and the zone its times are written in. */
export async function loadExportFacts({
  context,
  runSheet,
}: Ctx & { runSheet: RunSheetDto }): Promise<ExportFacts> {
  const [definition, responsibility, profile] = await Promise.all([
    loadDefinitionFacts({ context, runSheet }),
    canView({ context, feature: "responsibility" })
      ? context.db.responsibility.findFirst({
          where: { id: runSheet.responsibilityId },
          select: { name: true },
        })
      : null,
    context.db.organizationProfile.findFirst({ select: { timeZone: true } }),
  ]);
  return {
    ...definition,
    responsibilityName: responsibility?.name ?? null,
    timeZone: effectiveTimeZone({ organization: profile }),
  };
}

/** The language asked for, else the caller's own (`sv` without a profile, like `profile.get`). */
export async function exportLocale({
  context,
  locale,
}: Ctx & { locale: RunSheetExportLocale | undefined }): Promise<RunSheetExportLocale> {
  if (locale) return locale;
  const userId = context.actor.userId;
  if (!userId) return "sv";
  const profile = await context.db.userProfile.findUnique({
    where: { userId },
    select: { locale: true },
  });
  return profile?.locale === "en" ? "en" : "sv";
}
