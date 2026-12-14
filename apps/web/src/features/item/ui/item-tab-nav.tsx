import { getTranslations } from "next-intl/server";
import { PageTabNav } from "@/components/states/page-tab-nav";
import { itemRoute } from "@/lib/routes";
import type { ItemTab } from "../item-tabs";

export type ItemTabNavProps = {
  itemId: string;
  tabs: readonly ItemTab[];
  current: ItemTab;
};

/** The item page's tabs, like the order page's. */
export async function ItemTabNav({ itemId, tabs, current }: ItemTabNavProps) {
  const t = await getTranslations("item.tabs");
  return (
    <PageTabNav
      base={itemRoute({ id: itemId })}
      label={t("label")}
      current={current}
      tabs={tabs.map((tab) => ({ id: tab, label: t(tab) }))}
    />
  );
}
