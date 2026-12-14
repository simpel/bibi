import type { CSSProperties } from "react";
import { cn } from "../../lib/cn";
import { type DayTotal, sharesOf } from "./day-value";

/**
 * As the legend reads them: booked green, prebooked amber, and what is still open red, money
 * left on the table. Flat fills, no hatch.
 */
export const VALUE_FILLS: Record<"booked" | "prebooked" | "open", CSSProperties> = {
  booked: { backgroundColor: "var(--success)" },
  prebooked: { backgroundColor: "var(--attention)" },
  open: { backgroundColor: "var(--danger-subtle)", boxShadow: "inset 0 0 0 1px var(--danger)" },
};

/** A day's value as one bar: booked, then prebooked, then what is still open. */
export function DayValueBar({ total, className }: { total: DayTotal; className?: string }) {
  const shares = sharesOf({ total });
  return (
    <span aria-hidden className={cn("flex h-1 w-full overflow-hidden", className)}>
      {(["booked", "prebooked", "open"] as const).map((part) =>
        shares[part] > 0 ? (
          <span
            key={part}
            className="h-full"
            style={{ width: `${shares[part] * 100}%`, ...VALUE_FILLS[part] }}
          />
        ) : null,
      )}
    </span>
  );
}
