import { CapabilityDisplay, type CapabilityDisplayProps } from "./capability-display";
import { parsePrice } from "./parse-price";

export type PricedDisplayProps = Omit<CapabilityDisplayProps, "capability" | "rows"> & {
  /** Formatted price with its unit, e.g. "250 kr per person"; null = no price. */
  price: string | null;
  /** Explicit unit override, e.g. "per person" or "/ hour". */
  unit?: string | null;
  /** Formatted VAT, e.g. "12 %"; null = the venue default. */
  vat?: string | null;
  vatLabel?: string;
};

type PriceBodyProps = {
  amount: string;
  unit?: string;
  vat?: string | null;
  vatLabel?: string;
  isPlain: boolean;
};

function PriceBody({ amount, unit, vat, vatLabel, isPlain }: PriceBodyProps) {
  return (
    <div className={isPlain ? "flex flex-col gap-0.5" : "flex flex-col gap-1.5"}>
      <div className="flex flex-wrap items-baseline gap-1.5">
        <span
          className={
            isPlain
              ? "font-wide text-body font-semibold text-fg tabular-nums"
              : "font-wide text-figure text-fg tabular-nums"
          }
        >
          {amount}
        </span>
        {unit ? (
          <span className="font-sans text-caption font-normal text-fg-muted sm:text-body-sm">
            {unit}
          </span>
        ) : null}
      </div>

      {vat ? (
        <div className="flex items-center gap-1.5 pt-0.5">
          <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 font-sans text-caption font-normal text-fg-muted">
            {vatLabel ? `${vatLabel}: ${vat}` : `VAT: ${vat}`}
          </span>
        </div>
      ) : null}
    </div>
  );
}

/** PRICED capability: price and unit, plus VAT when set. */
export function PricedDisplay({
  price,
  unit: explicitUnit,
  vat,
  vatLabel,
  variant,
  density,
  className,
  ...rest
}: PricedDisplayProps) {
  if (!price) return null;

  const { amount, unit } = parsePrice({ raw: price, explicitUnit });
  const isPlain = variant === "plain";

  return (
    <CapabilityDisplay
      capability="PRICED"
      variant={variant}
      density={density}
      className={className}
      {...rest}
    >
      <PriceBody amount={amount} unit={unit} vat={vat} vatLabel={vatLabel} isPlain={isPlain} />
    </CapabilityDisplay>
  );
}
