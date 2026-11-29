"use client";

import type { VocabularyTemplateKey } from "@bibi/core";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@bibi/ui";
import { DownloadIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useRouter } from "@/lib/navigation";
import { useToastAction } from "@/lib/use-toast-action";
import { importVocabularyTemplateAction } from "../actions";

export type TemplateOption = {
  key: VocabularyTemplateKey;
  name: string;
  description: string;
  valueCount: string;
  /** A list with the template's name exists already, so the import would be refused. */
  imported: boolean;
};
export type TemplateGroup = { id: string; label: string; templates: TemplateOption[] };
export type ImportTemplateButtonProps = { groups: TemplateGroup[] };

/** Opens the ready-made lists, grouped; each imports as an ordinary list staff can edit. */
export function ImportTemplateButton({ groups }: ImportTemplateButtonProps) {
  const t = useTranslations("vocabulary");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { pending, run } = useToastAction();
  const importTemplate = ({ template }: { template: VocabularyTemplateKey }) =>
    run({
      action: () => importVocabularyTemplateAction({ template }),
      messages: {
        pending: t("importing"),
        success: ({ value }) => t("imported", { name: value.name }),
      },
      onSuccess: () => router.refresh(),
    });
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <DownloadIcon />
        {t("importTemplate")}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t("importTemplate")}</DialogTitle>
            <DialogDescription>{t("importTemplateDescription")}</DialogDescription>
          </DialogHeader>
          {groups.map((group) => (
            <section key={group.id} className="grid gap-2">
              <h3 className="font-medium text-sm">{group.label}</h3>
              <ul className="grid gap-2">
                {group.templates.map((template) => (
                  <li key={template.key} className="flex items-center gap-3 rounded-md border p-3">
                    <div className="grid flex-1 gap-0.5">
                      <span className="font-medium text-sm">
                        {template.name}{" "}
                        <span className="font-normal text-muted-foreground">
                          · {template.valueCount}
                        </span>
                      </span>
                      <span className="text-muted-foreground text-sm">{template.description}</span>
                    </div>
                    <Button
                      variant="outline"
                      disabled={template.imported || pending}
                      onClick={() => importTemplate({ template: template.key })}
                    >
                      {template.imported ? t("templateImported") : t("importAction")}
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </DialogContent>
      </Dialog>
    </>
  );
}
