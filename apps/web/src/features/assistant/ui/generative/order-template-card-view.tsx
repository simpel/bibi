"use client";

import { Card, CardContent, CardHeader, CardTitle, StatusBadge } from "@bibi/ui";
import { useTranslations } from "next-intl";
import { Link } from "@/lib/navigation";
import { ROUTES } from "@/lib/routes";
import type { GenerativeProps } from "./generative-props";

export type OrderTemplateCardViewProps = GenerativeProps<"order-template-card">;

/** One predefined order: its name, status and how many lines it makes. */
export function OrderTemplateCardView({ template }: OrderTemplateCardViewProps) {
  const t = useTranslations("assistant.ui.orderTemplate");
  const active = template.status === "ACTIVE";
  return (
    <Card data-slot="order-template-card" className="shadow-none">
      <CardHeader className="flex-row items-start justify-between gap-2 p-4 pb-2">
        <CardTitle className="text-base">{template.name}</CardTitle>
        <StatusBadge
          label={active ? t("singular") : t("archived")}
          color={active ? "var(--success)" : undefined}
        />
      </CardHeader>
      <CardContent className="grid gap-1 p-4 pt-0 text-sm text-muted-foreground">
        <p>{t("lines", { count: template.lines.length })}</p>
        <Link href={ROUTES.packages} className="text-primary hover:underline">
          {t("open")}
        </Link>
      </CardContent>
    </Card>
  );
}
