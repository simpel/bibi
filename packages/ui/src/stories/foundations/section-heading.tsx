type SectionHeadingProps = {
  title: string;
  description: string;
};

export function SectionHeading({ title, description }: SectionHeadingProps) {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="text-heading text-foreground">{title}</h2>
      <p className="text-body-sm text-muted-foreground">{description}</p>
    </div>
  );
}
