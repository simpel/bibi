import type { PublicQuoteDto, PublicQuoteGroup, PublicQuoteLine } from "@bibi/core/schemas";

/** The customer's pick per open option group: group id → the chosen option's `lineId`. */
export type QuotePicks = Readonly<Record<string, string>>;

export type QuoteOption = { line: PublicQuoteLine; subLines: PublicQuoteLine[] };

/** What the page lists, in order: a plain line, or an open group the customer picks from. */
export type QuoteBlock =
  | { type: "line"; line: PublicQuoteLine }
  | { type: "group"; group: PublicQuoteGroup; options: QuoteOption[] };

type BlocksInput = Pick<PublicQuoteDto, "lines" | "groups">;

/** Option groups the customer still has to decide (ADR 0124); chosen ones are plain lines. */
export const openGroups = ({ groups }: Pick<PublicQuoteDto, "groups">): PublicQuoteGroup[] =>
  groups.filter((group) => !group.chosen);

/**
 * The lines as blocks: the options of an open group collapse into one block at the position of
 * its first option, each option carrying the sub-lines listed under it.
 */
export function quoteBlocks({ lines, groups }: BlocksInput): QuoteBlock[] {
  const open = new Map(openGroups({ groups }).map((group) => [group.id, group]));
  const blocks: QuoteBlock[] = [];
  const emitted = new Map<string, Extract<QuoteBlock, { type: "group" }>>();
  let last: QuoteOption | null = null;
  for (const line of lines) {
    const group = line.alternativeGroupId ? open.get(line.alternativeGroupId) : undefined;
    if (group) {
      let block = emitted.get(group.id);
      if (!block) {
        block = { type: "group", group, options: [] };
        emitted.set(group.id, block);
        blocks.push(block);
      }
      last = { line, subLines: [] };
      block.options.push(last);
    } else if (line.subLine && last) {
      last.subLines.push(line);
    } else {
      last = null;
      blocks.push({ type: "line", line });
    }
  }
  return blocks;
}

export type PickedTotals = {
  totalExclVatMinor: number;
  vatMinor: number;
  totalInclVatMinor: number;
  totalIsFrom: boolean;
};

type TotalsInput = Pick<PublicQuoteDto, "lines" | "groups" | "totals"> & { picks: QuotePicks };

/**
 * The totals with the customer's picks: for each picked group, the options counted now are
 * taken out and the picked one added. "From" stays while any open group has no pick.
 */
export function pickedTotals({ lines, groups, totals, picks }: TotalsInput): PickedTotals {
  const byId = new Map(lines.map((line) => [line.lineId, line]));
  let excl = totals.totalExclVatMinor;
  let incl = totals.totalInclVatMinor;
  let undecided = 0;
  for (const group of openGroups({ groups })) {
    const picked = picks[group.id] ? byId.get(picks[group.id] ?? "") : undefined;
    if (!picked) {
      undecided += 1;
      continue;
    }
    for (const id of group.optionLineIds) {
      const option = byId.get(id);
      if (!option?.inTotal) continue;
      excl -= option.totalExclVatMinor;
      incl -= option.totalInclVatMinor;
    }
    excl += picked.totalExclVatMinor;
    incl += picked.totalInclVatMinor;
  }
  return {
    totalExclVatMinor: excl,
    vatMinor: incl - excl,
    totalInclVatMinor: incl,
    totalIsFrom: totals.totalIsFrom && undecided > 0,
  };
}

/** The picks in group order, ready for `chosenLineIds`; null while a group is undecided. */
export function chosenLineIds({
  groups,
  picks,
}: Pick<PublicQuoteDto, "groups"> & { picks: QuotePicks }): string[] | null {
  const chosen = openGroups({ groups }).map((group) => picks[group.id]);
  return chosen.every((id): id is string => Boolean(id)) ? chosen : null;
}
