import type { LineChange, OrderLineDto } from "@bibi/core/schemas";
import { type ColumnDef, cn, StatusBadge } from "@bibi/ui";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { useNumberFormat } from "@/lib/number/use-number-format";
import { LineVatRows } from "./line-vat-rows";

const CHANGE_COLOR: Record<LineChange, string> = {
  ADDED: "var(--success)",
  CHANGED: "var(--warning)",
  UNCHANGED: "var(--muted-foreground)",
};

/**
 * A line of the quote, or a line this version removed (shown struck through). A sub-line comes
 * right after its parent (core orders them) and is indented; an add-on is marked (ADR 0088).
 */
export type QuoteLineRow = {
  line: OrderLineDto & { change?: LineChange | null };
  removed: boolean;
};

type Column = ColumnDef<QuoteLineRow>;
type Translate = ReturnType<typeof useTranslations<"quote">>;

const STRUCK = "text-muted-foreground line-through";

type ValueColumnInput = {
  t: Translate;
  id: "quantity" | "unitPrice" | "discount" | "vat" | "total";
  sort: (line: QuoteLineRow["line"]) => number;
  show: (line: QuoteLineRow["line"]) => string | number;
};

/** A plain value column that is struck through on removed lines. */
const valueColumn = ({ t, id, sort, show }: ValueColumnInput): Column => ({
  id,
  header: t(`lines.${id}`),
  accessorFn: ({ line }) => sort(line),
  cell: ({ row: { original } }) => (
    <span className={original.removed ? STRUCK : undefined}>{show(original.line)}</span>
  ),
});

const itemColumn = ({ t }: { t: Translate }): Column => ({
  id: "item",
  header: t("lines.item"),
  accessorFn: ({ line }) => line.name,
  cell: ({ row: { original } }) => (
    <span className={cn("block", original.line.parentLineId && "pl-4", original.removed && STRUCK)}>
      <span className="font-medium">{original.line.name}</span>
      {original.line.role === "ADD_ON" ? (
        <StatusBadge label={t("lines.addOn")} className="ml-2" />
      ) : null}
      {original.line.alternativeGroupName ? (
        <span className="block text-xs text-muted-foreground">
          {t("lines.option", { name: original.line.alternativeGroupName })}
          {original.line.inTotal ? null : ` · ${t("lines.notInTotal")}`}
        </span>
      ) : null}
      {original.line.tags.length > 0 ? (
        <span className="block text-xs text-muted-foreground">
          {original.line.tags.map((tag) => tag.name).join(", ")}
        </span>
      ) : null}
    </span>
  ),
});

const vatColumn = ({ t }: { t: Translate }): Column => ({
  id: "vat",
  header: t("lines.vat"),
  accessorFn: ({ line }) => line.vatRatePercent,
  cell: ({ row: { original } }) => (
    <span className={original.removed ? STRUCK : undefined}>
      {original.line.vatRatePercent} %
      <LineVatRows line={original.line} />
    </span>
  ),
});

const changeColumn = ({ t }: { t: Translate }): Column => ({
  id: "change",
  header: t("lines.change"),
  accessorFn: ({ line, removed }) => (removed ? "REMOVED" : (line.change ?? "")),
  cell: ({ row: { original } }) => {
    if (original.removed)
      return <StatusBadge label={t("changes.REMOVED")} color={"var(--destructive)"} />;
    const { change } = original.line;
    return change ? (
      <StatusBadge label={t(`changes.${change}`)} color={CHANGE_COLOR[change]} />
    ) : null;
  },
});

/** Item · quantity · unit price · discount · VAT · total · change marker. */
export function useQuoteLineColumns(): Column[] {
  const t = useTranslations("quote");
  const { money } = useNumberFormat();
  return useMemo<Column[]>(() => {
    return [
      itemColumn({ t }),
      valueColumn({ t, id: "quantity", sort: (l) => l.quantity, show: (l) => l.quantity }),
      valueColumn({
        t,
        id: "unitPrice",
        sort: (l) => l.unitPriceMinor,
        show: (l) => money({ minor: l.unitPriceMinor }),
      }),
      valueColumn({
        t,
        id: "discount",
        sort: (l) => l.discountPercent ?? 0,
        show: (l) => (l.discountPercent ? `${l.discountPercent} %` : "–"),
      }),
      vatColumn({ t }),
      valueColumn({
        t,
        id: "total",
        sort: (l) => l.totalExclVatMinor,
        show: (l) => money({ minor: l.totalExclVatMinor }),
      }),
      changeColumn({ t }),
    ];
  }, [t, money]);
}
