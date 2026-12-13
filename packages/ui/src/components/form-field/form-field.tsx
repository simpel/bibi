import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Label } from "../label/label";

export type FormFieldProps = {
  /** Same id must be set on the control (Input, Textarea, ...) inside children. */
  id: string;
  label: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  /** The translated word shown for a required field; defaults to "(required)". */
  requiredText?: string;
  className?: string;
  children: ReactNode;
};

export function FormField({
  id,
  label,
  description,
  error,
  required,
  requiredText,
  className,
  children,
}: FormFieldProps) {
  return (
    <div data-slot="form-field" className={cn("grid gap-1.5", className)}>
      <Label htmlFor={id} required={required} requiredText={requiredText}>
        {label}
      </Label>
      {children}
      {description ? (
        <p id={`${id}-description`} className="text-body-sm text-fg-muted">
          {description}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-body-sm text-danger-fg">
          {error}
        </p>
      ) : null}
    </div>
  );
}
