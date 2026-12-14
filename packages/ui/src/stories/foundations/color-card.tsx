import type { ColorTokenDef } from "./color-types";

type ColorCardProps = {
  token: ColorTokenDef;
};

export function ColorCard({ token }: ColorCardProps) {
  const hasFg = Boolean(token.fgVariable);
  return (
    <div className="flex flex-col overflow-hidden rounded-surface border border-border-subtle bg-card text-card-foreground">
      <div
        className="flex h-20 items-center justify-between border-b border-border-subtle p-4"
        style={{
          background: `var(--${token.variable})`,
          color: hasFg ? `var(--${token.fgVariable})` : undefined,
        }}
      >
        <span className="text-body-sm font-semibold">{hasFg ? "Aa Sample" : ""}</span>
        <code className="rounded-sm bg-background px-1.5 py-0.5 text-caption text-foreground">
          --{token.variable}
        </code>
      </div>
      <div className="flex flex-col gap-1 p-3">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-body-sm font-semibold text-foreground">{token.name}</span>
          <span className="text-caption text-muted-foreground">{token.role}</span>
        </div>
        <p className="text-caption text-muted-foreground">{token.description}</p>
      </div>
    </div>
  );
}
