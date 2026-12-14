export type AppCardLegendProps = {
  /** @deprecated Ignored: cards no longer pulse while they happen. */
  live?: boolean;
  /** @deprecated Ignored: cards no longer carry cues that need a legend. */
  following?: boolean;
  className?: string;
};

/**
 * @deprecated Cards show one status badge and at most one attention badge, in words, so they need
 * no legend (spec: home, Tone). Renders nothing; remove the call sites.
 */
export function AppCardLegend({ className: _className }: AppCardLegendProps) {
  return null;
}
