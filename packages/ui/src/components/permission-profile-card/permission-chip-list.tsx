import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

export const permissionChipVariants = cva("rounded-md px-2 py-0.5 text-caption", {
  variants: {
    tone: {
      neutral: "bg-muted text-fg",
      allow: "bg-accent-subtle text-accent-fg",
      deny: "bg-danger-subtle text-danger-fg",
    },
  },
  defaultVariants: { tone: "neutral" },
});

export type PermissionChipListProps = VariantProps<typeof permissionChipVariants> & {
  /** Localised section title. */
  title: string;
  /** Already translated chips, e.g. "Items: Edit". */
  chips: readonly string[];
  className?: string;
};

/** A titled group of small labels; renders nothing when there are no chips. */
export function PermissionChipList({ title, chips, tone, className }: PermissionChipListProps) {
  if (chips.length === 0) return null;
  return (
    <section data-slot="permission-chip-list" className={cn("grid gap-1", className)}>
      <h4 className="font-wide text-label text-fg-muted uppercase">{title}</h4>
      <ul className="flex flex-wrap gap-1">
        {chips.map((chip) => (
          <li key={chip} className={permissionChipVariants({ tone })}>
            {chip}
          </li>
        ))}
      </ul>
    </section>
  );
}
