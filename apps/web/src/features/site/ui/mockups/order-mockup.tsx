import { StatusBadge } from "@bibi/ui";
import { getTranslations } from "next-intl/server";
import { MockupFrame } from "./mockup-frame";

const LINES = ["activity", "lunch", "room"] as const;

export async function OrderMockup() {
  const t = await getTranslations("site.mockup.order");
  return (
    <MockupFrame title={t("title")}>
      <div className="flex items-center justify-between">
        <span className="text-lg">{t("title")}</span>
        <StatusBadge label={t("status")} />
      </div>
      <ul className="grid divide-y rounded-lg border">
        {LINES.map((line) => (
          <li key={line} className="flex items-center justify-between px-3 py-2.5">
            <span>{t(line)}</span>
            <span className="text-muted-foreground">{t("guests")}</span>
          </li>
        ))}
      </ul>
      <div className="flex items-end justify-between pt-1">
        <span className="text-muted-foreground">{t("total")}</span>
        <span className="font-wide text-2xl tabular-nums">{t("amount")}</span>
      </div>
      <div className="flex items-center justify-between rounded-lg bg-accent px-3 py-2.5">
        <span>{t("payment")}</span>
        <StatusBadge label={t("paid")} color={"var(--success)"} />
      </div>
    </MockupFrame>
  );
}
