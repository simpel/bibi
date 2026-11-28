import { cn } from "@bibi/ui";
import { useTranslations } from "next-intl";
import type { PickedTotals } from "../lib/quote-picks";

export type QuoteTotalsProps = {
  totals: PickedTotals;
  money: (amount: { minor: number }) => string;
};

/** Excl. VAT, VAT and the total incl. VAT ("from" while an option is still to be chosen). */
export function QuoteTotals({ totals, money }: QuoteTotalsProps) {
  const t = useTranslations("quotePage");
  const show = ({ minor }: { minor: number }) =>
    totals.totalIsFrom ? t("from", { amount: money({ minor }) }) : money({ minor });
  const rows = [
    { key: "totalExclVat", minor: totals.totalExclVatMinor },
    { key: "vat", minor: totals.vatMinor },
    { key: "totalInclVat", minor: totals.totalInclVatMinor },
  ] as const;
  return (
    <dl className="grid gap-1 border-t pt-2 text-sm" aria-live="polite">
      {rows.map(({ key, minor }) => (
        <div key={key} className="flex justify-between gap-3">
          <dt className={key === "totalInclVat" ? "font-medium" : "text-muted-foreground"}>
            {t(key)}
          </dt>
          <dd className={cn("tabular-nums", key === "totalInclVat" && "text-base font-semibold")}>
            {show({ minor })}
          </dd>
        </div>
      ))}
    </dl>
  );
}
