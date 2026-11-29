import { listVocabularies, listVocabularyTemplates } from "@bibi/core";
import type { Locale } from "@bibi/i18n";
import { getTranslations } from "next-intl/server";
import { AdminSection } from "@/components/admin/admin-section";
import { EmptyState } from "@/components/states/empty-state";
import { ErrorState } from "@/components/states/error-state";
import { can, getCallerAbilities, rowAccess } from "@/server/caller-abilities";
import { handleLoadError } from "@/server/load-error";
import { runOperation } from "@/server/run-operation";
import { CreateVocabularyButton } from "./create-vocabulary-button";
import { ImportTemplateButton, type TemplateGroup } from "./import-template-button";
import { VocabularyTable } from "./vocabulary-table";

export type VocabularyListProps = { locale: Locale };

type Translate = Awaited<ReturnType<typeof getTranslations<"vocabulary">>>;
const GROUPS = ["food", "access", "resources", "visits", "hospitality"] as const;

type TemplateGroupsInput = { t: Translate; existing: string[] };

/** The picker's groups with their texts, prepared on the server. */
function templateGroups({ t, existing }: TemplateGroupsInput): TemplateGroup[] {
  const templates = listVocabularyTemplates();
  return GROUPS.map((id) => ({
    id,
    label: t(`templateGroups.${id}`),
    templates: templates
      .filter((template) => template.group === id)
      .map((template) => ({
        key: template.key,
        name: template.name,
        description: t(`templateDescriptions.${template.key}`),
        valueCount: t("valueCount", { count: template.valueCount }),
        imported: existing.includes(template.name),
      })),
  }));
}

const PAGE_SIZE = 100;
const CREATE = "configuration:write";

/** The `lists` section: header with create and the ready-made list import, table. */
export async function VocabularyList({ locale }: VocabularyListProps) {
  const [t, abilities, result] = await Promise.all([
    getTranslations("vocabulary"),
    getCallerAbilities(),
    runOperation({ operation: listVocabularies, input: { limit: PAGE_SIZE } }),
  ]);
  const create = can({ abilities, permission: CREATE }) ? <CreateVocabularyButton /> : undefined;
  const existing = result.ok ? result.value.items.map((list) => list.name) : [];
  const actions = create && (
    <>
      <ImportTemplateButton groups={templateGroups({ t, existing })} />
      {create}
    </>
  );
  const section = {
    section: "lists" as const,
    description: t("listDescription"),
    actions,
  };
  if (!result.ok) {
    const errorKey = handleLoadError({ error: result.error, locale });
    return (
      <AdminSection {...section}>
        <ErrorState errorKey={errorKey} inline />
      </AdminSection>
    );
  }
  const { items } = result.value;
  // Nothing to show and nothing the caller may create here: the section stays off the page.
  if (items.length === 0 && !create) return null;
  return (
    <AdminSection {...section}>
      {items.length === 0 ? (
        <EmptyState title={t("empty")} description={t("emptyDescription")} action={create} />
      ) : (
        <VocabularyTable
          vocabularies={items}
          access={rowAccess({ abilities, feature: "configuration" })}
        />
      )}
    </AdminSection>
  );
}
