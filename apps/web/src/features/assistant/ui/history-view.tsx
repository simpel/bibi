"use client";

import { Button } from "@bibi/ui";
import { PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { InlineLoadError } from "@/components/states/inline-load-error";
import { ArchiveConversationDialog } from "./archive-conversation-dialog";
import { HistoryList } from "./history-list";
import { useConversationHistory } from "./use-conversation-history";

/** Full-page conversation history: open, rename and archive earlier conversations, or start a new one. */
export function HistoryView() {
  const t = useTranslations("assistant.history");
  const { items, loading, errorKey, editing, setEditing, archiving, startNew } =
    useConversationHistory();
  return (
    <section className="grid gap-4" data-slot="assistant-history">
      <div className="flex items-center justify-between gap-2">
        <h1 className="font-serif text-title">{t("title")}</h1>
        <Button variant="outline" size="sm" onClick={startNew}>
          <PlusIcon />
          {t("new")}
        </Button>
      </div>
      <InlineLoadError errorKey={errorKey} />
      {items.length === 0 && !loading ? (
        <p className="py-6 text-center text-sm text-muted-foreground">{t("empty")}</p>
      ) : null}
      <HistoryList editing={editing} onEdit={setEditing} />
      <ArchiveConversationDialog conversation={archiving} onClose={() => setEditing(null)} />
    </section>
  );
}
