import { cn } from "@bibi/ui";

export type SiteSectionHeadingProps = {
  /** Id of the `h2`, for the section's `aria-labelledby`. */
  id: string;
  label: string;
  title: string;
  lead?: string;
  className?: string;
};

/** The opening of a section: a small wayfinding label, the `h2` and an optional lead. */
export function SiteSectionHeading({ id, label, title, lead, className }: SiteSectionHeadingProps) {
  return (
    <div className={cn("grid max-w-2xl gap-3", className)}>
      <p className="font-wide text-label text-fg-muted uppercase">{label}</p>
      <h2 id={id} className="text-balance text-title">
        {title}
      </h2>
      {lead ? <p className="text-pretty text-body-lg text-fg-muted">{lead}</p> : null}
    </div>
  );
}
