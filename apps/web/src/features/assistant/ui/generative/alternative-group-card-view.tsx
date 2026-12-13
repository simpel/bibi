"use client";

import { Card, CardContent, CardHeader, CardTitle, StatusBadge } from "@bibi/ui";
import { useTranslations } from "next-intl";
import { Link } from "@/lib/navigation";
import { orderRoute } from "@/lib/routes";
import type { GenerativeProps } from "./generative-props";

export type AlternativeGroupCardViewProps = GenerativeProps<"alternative-group-card">;

/** One alternative group (ADR 0052): how many options, whether one is chosen, and its order. */
export function AlternativeGroupCardView({ group }: AlternativeGroupCardViewProps) {
  const t = useTranslations("assistant.ui.alternativeGroup");
  return (
    <Card data-slot="alternative-group-card" className="shadow-none">
      <CardHeader className="flex-row items-start justify-between gap-2 p-4 pb-2">
        <CardTitle className="text-base">{group.name}</CardTitle>
        <StatusBadge
          label={group.chosenLineId ? t("chosen") : t("open")}
          color={group.chosenLineId ? "var(--success)" : undefined}
        />
      </CardHeader>
      <CardContent className="grid gap-1 p-4 pt-0 text-sm text-muted-foreground">
        <p>{t("options", { count: group.optionLineIds.length })}</p>
        {group.status === "ARCHIVED" ? <p>{t("archived")}</p> : null}
        <Link href={orderRoute({ id: group.orderId })} className="text-primary hover:underline">
          {t("openOrder")}
        </Link>
      </CardContent>
    </Card>
  );
}
