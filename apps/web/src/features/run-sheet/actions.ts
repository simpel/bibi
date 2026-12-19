"use server";

import {
  type ExportFile,
  exportRunSheet,
  fulfillRunSheet,
  publishRunSheet,
  type RunSheetDto,
  type RunSheetExportFormat,
  type RunSheetExportLocale,
  unfulfillRunSheet,
} from "@bibi/core";
import type { ActionResult } from "@/lib/action-result";
import { runOperation } from "@/server/run-operation";
import { toActionResult } from "@/server/to-action-result";

export type RunSheetIdActionInput = { id: string };
export type SendRunSheetActionInput = RunSheetIdActionInput;
export type ExportRunSheetActionInput = RunSheetIdActionInput & {
  format: RunSheetExportFormat;
  /** The page's language: headings and dates in csv and pdf. */
  locale: RunSheetExportLocale;
};

export async function publishRunSheetAction({
  id,
}: RunSheetIdActionInput): Promise<ActionResult<RunSheetDto>> {
  return toActionResult({
    result: await runOperation({ operation: publishRunSheet, input: { id } }),
  });
}

/** Compatibility alias for publishRunSheetAction. */
export const sendRunSheetAction = publishRunSheetAction;

export async function fulfillRunSheetAction({
  id,
}: RunSheetIdActionInput): Promise<ActionResult<RunSheetDto>> {
  return toActionResult({
    result: await runOperation({ operation: fulfillRunSheet, input: { id } }),
  });
}

export async function unfulfillRunSheetAction({
  id,
}: RunSheetIdActionInput): Promise<ActionResult<RunSheetDto>> {
  return toActionResult({
    result: await runOperation({ operation: unfulfillRunSheet, input: { id } }),
  });
}

/** The run sheet version as a file in the page's language (`runSheet.export`). */
export async function exportRunSheetAction({
  id,
  format,
  locale,
}: ExportRunSheetActionInput): Promise<ActionResult<ExportFile>> {
  const input = { id, format, locale };
  return toActionResult({ result: await runOperation({ operation: exportRunSheet, input }) });
}
