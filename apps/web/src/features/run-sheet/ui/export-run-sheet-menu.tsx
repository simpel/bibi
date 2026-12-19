"use client";

import type { RunSheetExportFormat } from "@bibi/core/schemas";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@bibi/ui";
import { ChevronDownIcon, DownloadIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { downloadExportFile } from "@/lib/download-export-file";
import { useToastAction } from "@/lib/use-toast-action";
import { exportRunSheetAction } from "../actions";

export type ExportRunSheetMenuProps = { id: string };

/** The page's PDF first: what a kitchen prints. */
const FORMATS: readonly RunSheetExportFormat[] = ["pdf", "csv", "json"];

/** Export: downloads this run sheet version as PDF, CSV or JSON (`runSheet.export`). */
export function ExportRunSheetMenu({ id }: ExportRunSheetMenuProps) {
  const t = useTranslations("runSheet.export");
  const locale = useLocale() === "en" ? "en" : "sv";
  const { run, pending } = useToastAction();
  const download = ({ format }: { format: RunSheetExportFormat }) =>
    run({
      action: () => exportRunSheetAction({ id, format, locale }),
      messages: { pending: t("pending"), success: t("done") },
      onSuccess: ({ value }) => downloadExportFile({ file: value }),
    });
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" pending={pending}>
          <DownloadIcon aria-hidden />
          {t("button")}
          <ChevronDownIcon aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {FORMATS.map((format) => (
          <DropdownMenuItem key={format} onSelect={() => download({ format })}>
            {t(`formats.${format}`)}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
