import type { PublicQuoteLine } from "@bibi/core/schemas";
import { Badge, ChoiceCard, cn } from "@bibi/ui";
import { useTranslations } from "next-intl";
import type { QuoteBlock, QuoteOption, QuotePicks } from "../lib/quote-picks";

type Money = (amount: { minor: number }) => string;

type LineProps = { line: PublicQuoteLine; money: Money };

/** Quantity × unit price, a discount and whether it counts; a part has no price. */
function LineDetail({ line, money }: LineProps) {
  const t = useTranslations("quotePage");
  const priced = line.role !== "PART";
  const parts = [
    priced
      ? t("quantityPrice", {
          quantity: line.quantity,
          price: money({ minor: line.unitPriceMinor }),
        })
      : t("quantity", { quantity: line.quantity }),
    priced && line.discountPercent ? t("discount", { percent: line.discountPercent }) : null,
    priced && !line.inTotal && !line.alternativeGroupId ? t("notInTotal") : null,
  ];
  return (
    <span className="block text-xs text-muted-foreground">
      {parts.filter((part) => part !== null).join(" · ")}
    </span>
  );
}

const ROLE_KEY = { ADD_ON: "addOn", OPTION: "option" } as const;

/** One line: its name and role badge with the total, the detail beneath; a sub-line is indented. */
function LineRow({ line, money }: LineProps) {
  const t = useTranslations("quotePage");
  const roleKey = line.role === "ADD_ON" || line.role === "OPTION" ? ROLE_KEY[line.role] : null;
  return (
    <li className={cn("flex items-start justify-between gap-3 py-2", line.subLine && "pl-4")}>
      <span className="min-w-0">
        <span className={cn("break-words", line.subLine ? "text-sm" : "font-medium")}>
          {line.name}
        </span>
        {roleKey ? (
          <Badge variant="outline" className="ml-2">
            {t(roleKey)}
          </Badge>
        ) : null}
        <LineDetail line={line} money={money} />
      </span>
      {line.role === "PART" ? null : (
        <span className={cn("shrink-0 text-sm tabular-nums", !line.inTotal && "line-through")}>
          {money({ minor: line.totalExclVatMinor })}
        </span>
      )}
    </li>
  );
}

type GroupProps = {
  block: Extract<QuoteBlock, { type: "group" }>;
  money: Money;
  picks: QuotePicks;
  onPick?: ((input: { groupId: string; lineId: string }) => void) | undefined;
};

type OptionProps = { option: QuoteOption; money: Money; selected: boolean; onSelect?: () => void };

/** One option of a group: a large tap target with its price, the sub-lines beneath. */
function OptionCard({ option, money, selected, onSelect }: OptionProps) {
  const { line } = option;
  return (
    <ChoiceCard
      selected={selected}
      onClick={onSelect}
      className="min-h-14"
      title={
        <span className="flex items-start justify-between gap-3">
          <span className="break-words">{line.name}</span>
          <span className="shrink-0 tabular-nums">{money({ minor: line.totalExclVatMinor })}</span>
        </span>
      }
    >
      <LineDetail line={line} money={money} />
      {option.subLines.map((sub) => (
        <span key={sub.lineId} className="block pl-3 text-xs text-muted-foreground">
          {sub.name}
        </span>
      ))}
    </ChoiceCard>
  );
}

/** The customer picks one option of an open group (ADR 0124). */
function GroupChoice({ block, money, picks, onPick }: GroupProps) {
  const t = useTranslations("quotePage");
  const { group, options } = block;
  return (
    <li className="grid gap-2 py-3">
      <fieldset className="grid gap-2">
        <legend className="mb-1 text-sm font-medium">{t("choose", { name: group.name })}</legend>
        {options.map((option) => {
          const { lineId } = option.line;
          return (
            <OptionCard
              key={lineId}
              option={option}
              money={money}
              selected={picks[group.id] === lineId}
              {...(onPick ? { onSelect: () => onPick({ groupId: group.id, lineId }) } : {})}
            />
          );
        })}
      </fieldset>
    </li>
  );
}

export type QuoteLinesProps = {
  blocks: readonly QuoteBlock[];
  money: Money;
  /** The picks so far; an open group is a choice only when `onPick` is given. */
  picks?: QuotePicks;
  onPick?: GroupProps["onPick"];
};

/** What the quote includes, as the customer received it; an open group is a choice to make. */
export function QuoteLines({ blocks, money, picks = {}, onPick }: QuoteLinesProps) {
  const t = useTranslations("quotePage");
  return (
    <section className="grid gap-1">
      <h2 className="text-sm text-muted-foreground">{t("lines")}</h2>
      <ul className="divide-y">
        {blocks.map((block) =>
          block.type === "line" ? (
            <LineRow key={block.line.lineId} line={block.line} money={money} />
          ) : (
            <GroupChoice
              key={block.group.id}
              block={block}
              money={money}
              picks={picks}
              onPick={onPick}
            />
          ),
        )}
      </ul>
    </section>
  );
}
