import type { ReactNode } from "react";

type PageHeaderProps = {
  title: ReactNode;
  description: string;
};

export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-2 border-b border-border-subtle pb-6">
      {typeof title === "string" ? (
        <h1 className="font-serif text-title text-foreground">{title}</h1>
      ) : (
        title
      )}
      <p className="max-w-measure text-body text-muted-foreground">{description}</p>
    </header>
  );
}
