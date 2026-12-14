import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";
import { inputFrame } from "../input/input";

export type TextareaProps = ComponentProps<"textarea">;

export function Textarea({ className, ...props }: TextareaProps) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(inputFrame({ lines: "multi" }), className)}
      {...props}
    />
  );
}
