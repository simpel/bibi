"use client";

import NumberFlow, { type Format, NumberFlowGroup, type NumberFlowProps } from "@number-flow/react";
import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";
import { FlowMemory, type RememberedValueInput } from "./flow-memory";

export { FlowMemory, NumberFlow, NumberFlowGroup, type NumberFlowProps, type RememberedValueInput };

export type HeroNumberSize = "sm" | "md" | "lg" | "xl";

export type HeroNumberProps = Omit<ComponentProps<"div">, "children"> & {
  value: number;
  label?: string;
  unit?: string;
  prefix?: string;
  suffix?: string;
  format?: Format;
  locales?: Intl.LocalesArgument;
  size?: HeroNumberSize;
  statusBadge?: string;
  numberClassName?: string;
};

const SIZE_CLASSES: Record<HeroNumberSize, string> = {
  sm: "text-heading",
  md: "text-figure",
  lg: "text-figure-lg",
  xl: "text-figure-lg",
};

type HeroNumberHeaderProps = Pick<HeroNumberProps, "label" | "statusBadge">;

function HeroNumberHeader({ label, statusBadge }: HeroNumberHeaderProps) {
  if (!label && !statusBadge) return null;
  return (
    <div className="flex items-center justify-between gap-3">
      {label ? (
        <span className="font-wide text-label text-fg-muted uppercase">{label}</span>
      ) : (
        <span />
      )}
      {statusBadge ? (
        <span className="rounded-full bg-success-subtle px-2 py-0.5 text-caption font-medium text-success-fg">
          {statusBadge}
        </span>
      ) : null}
    </div>
  );
}

export function HeroNumber({
  value,
  label,
  unit,
  prefix,
  suffix = unit ? ` ${unit}` : undefined,
  format,
  locales = "sv-SE",
  size = "lg",
  statusBadge,
  className,
  numberClassName,
  ...props
}: HeroNumberProps) {
  return (
    <div
      data-slot="hero-number"
      className={cn("flex flex-col gap-1.5 font-sans", className)}
      {...props}
    >
      <HeroNumberHeader label={label} statusBadge={statusBadge} />
      <div className="flex items-baseline gap-2">
        <NumberFlow
          value={value}
          locales={locales}
          format={format}
          prefix={prefix}
          suffix={suffix}
          className={cn("font-wide text-fg tabular-nums", SIZE_CLASSES[size], numberClassName)}
        />
      </div>
    </div>
  );
}
