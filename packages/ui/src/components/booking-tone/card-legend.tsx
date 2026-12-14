/** One legend entry's words: its name, then what it means. */
export type CardLegendEntry = { name: string; text: string };

export type CardLegendLabels = {
  following?: CardLegendEntry | undefined;
  done: CardLegendEntry;
  blocked: CardLegendEntry;
  fix: CardLegendEntry;
  live?: CardLegendEntry | undefined;
};

export type CardLegendProps = {
  labels: CardLegendLabels;
  title?: string | undefined;
  className?: string;
};

/**
 * @deprecated Cards no longer carry cues that need a legend: one status badge and at most one
 * attention badge say it in words (design decision "Fewer features per page"). Renders nothing;
 * kept so callers still compile. Remove the call sites.
 */
export function CardLegend({ labels: _labels }: CardLegendProps) {
  return null;
}
