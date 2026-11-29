"use client";

import type { ComponentProps } from "react";
import { HexColorInput, HexColorPicker } from "react-colorful";
import { cn } from "../../lib/cn";
import { Button } from "../button/button";
import { ColorSwatch } from "../color-swatch/color-swatch";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover";

const HEX = /^#[0-9a-fA-F]{6}$/;

export type ColorPickerProps = Omit<ComponentProps<"button">, "value" | "onChange"> & {
  /** `#rrggbb`, or "" for none. */
  value: string;
  onChange: (value: string) => void;
  /** Shown on the button while there is no colour. */
  placeholder?: string;
  /** The hex input's accessible name, e.g. "Hex code". */
  hexLabel: string;
  /** With a label, a button that clears the colour (an optional field). */
  clearLabel?: string;
};

/**
 * A colour field: a button with the swatch and hex code that opens a picker (saturation and hue,
 * dragged or moved with the arrow keys) and a hex input for an exact value.
 */
export function ColorPicker({
  value,
  onChange,
  placeholder,
  hexLabel,
  clearLabel,
  className,
  disabled,
  ...props
}: ColorPickerProps) {
  const color = HEX.test(value) ? value : null;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          data-slot="color-picker"
          disabled={disabled}
          className={cn("justify-start gap-2 font-mono", className)}
          {...props}
        >
          {color ? (
            <ColorSwatch size="md" color={color} />
          ) : (
            <span className="size-4 rounded-full border border-dashed border-input" />
          )}
          <span className={cn(!color && "font-sans text-muted-foreground")}>
            {color ?? placeholder}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="grid w-64 gap-3 p-3">
        <HexColorPicker color={color ?? "#000000"} onChange={onChange} className="h-44! w-full!" />
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">#</span>
          <HexColorInput
            color={color ?? ""}
            onChange={onChange}
            aria-label={hexLabel}
            className="flex h-9 w-full min-w-0 rounded-md border border-input bg-background px-3 py-1 font-mono text-sm uppercase shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        {clearLabel && color ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>
            {clearLabel}
          </Button>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}
